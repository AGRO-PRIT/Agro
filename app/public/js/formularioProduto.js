const botao = document.getElementById('adicionarProduto');
const formulario = document.getElementById('formularioProduto');
const novoProdutoForm = document.getElementById('novoProdutoForm');
const listaProdutos = document.getElementById('listaProdutos');
const closeBtn = document.querySelector('.modal-content-Produto .close, .modal-content-Produto .close2');
const imagePreview = document.getElementById('imagePreview');
const imageInput = document.getElementById('imageProdutoInput');
const precoInput = document.getElementById('precoProduto');
const ativo = document.getElementById('ativoProduto');

let valorFormatado = "";
let croppedImageBlob = null;


precoInput.addEventListener("input", function (e) {
    // Remove tudo que não for número
    let valor = e.target.value.replace(/\D/g, "");

    // Remove zeros à esquerda
    valor = valor.replace(/^0+/, '');

    // Garante pelo menos 3 dígitos (caso o valor seja pequeno)
    if (valor.length < 3) {
        valor = valor.padStart(3, '0');
    }

    const inteiro = valor.slice(0, -2);
    const centavos = valor.slice(-2);

    const inteiroComPonto = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    e.target.value = `R$ ${inteiroComPonto},${centavos}`;

    // Salva para envio posterior
    precoInput.dataset.valorNumerico = valor;
});

// Configuração do preview da imagem com cropper
imageInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const cropperImage = document.getElementById('cropperImage');
            cropperImage.src = event.target.result;
            CropperUtils.showCropperContainer('cropperContainer');
            CropperUtils.hideImagePreview('imagePreviewContainer');
            CropperUtils.initCropper(cropperImage);
        };
        reader.readAsDataURL(file);
    }
});

closeBtn.addEventListener('click', () => {
    formulario.style.display = 'none';
});

botao.addEventListener('click', () => {
    formulario.style.display = 'flex';
});


novoProdutoForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!validarFormulario()) return;

    // Get cropped image if cropper is active
    if (CropperUtils.cropper) {
        croppedImageBlob = await CropperUtils.getCroppedBlob(CropperUtils.cropper, 350, 300);
    }

    let precoNumerico = (
    parseInt(precoInput.dataset.valorNumerico || '0') / 100
).toFixed(2);


    const formData = new FormData();
    formData.append('nomeProduto', document.getElementById('nomeProduto').value);
    formData.append('precoProduto', precoNumerico);
    // formData.append('precoProduto', document.getElementById('precoProduto').value);
    formData.append('quantityProduto', document.getElementById('quantityProduto').value);
    formData.append('descriptionboxProduto', document.getElementById('descriptionboxProduto').value);
    formData.append('categoriaProduto', document.getElementById('categoriaProduto').value);
    formData.append('ativoProduto', document.getElementById('ativoProduto').checked ? 1 : 0);

    // Adiciona a imagem se existir
    if (croppedImageBlob) {
        formData.append('imageProduto', croppedImageBlob, 'cropped-image.jpg');
    } else if (imageInput.files[0]) {
        formData.append('imageProduto', imageInput.files[0]);
    }

    try {
        const response = await fetch('/produtosContaV', {
            method: 'POST',
            body: formData
            // Não definir Content-Type manualmente - o browser fará isso automaticamente
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Erro ao cadastrar produto');
        }

        if (data.success) {
            notify("Sucesso", data.message || "Produto cadastrado com sucesso!", "success", "right bottom");
            // Recarrega a página para mostrar o novo produto
            setTimeout(() => window.location.reload(), 1000);
        } else {
            notify("Erro", data.message || "Erro ao cadastrar produto", "error", "right bottom");
        }

    } catch (error) {
        console.error('Erro:', error);
        notify("Erro", error.message || 'Erro ao cadastrar produto', "error", "right bottom");
    }
});

function validarFormulario() {
    const nome = document.getElementById('nomeProduto').value.trim();
    const preco = document.getElementById('precoProduto').value.trim();
    const quantidade = document.getElementById('quantityProduto').value.trim();
    const categoria = document.getElementById('categoriaProduto').value;
    const imagem = imageInput.files[0];

    if (!nome) {
        notify("Aviso", "Por favor, informe o nome do produto", "warning", "right bottom");
        return false;
    }

     if (!preco || preco === 'R$ 0,00') {
        notify("Aviso", "Por favor, informe um preço válido", "warning", "right bottom");
        return false;
    }

    if (!quantidade || isNaN(parseInt(quantidade))) {
        notify("Aviso", "Por favor, informe uma quantidade válida", "warning", "right bottom");
        return false;
    }

    if (!categoria) {
        notify("Aviso", "Por favor, selecione uma categoria", "warning", "right bottom");
        return false;
    }

    if (!imagem) {
        notify("Aviso", "Por favor, selecione uma imagem para o produto", "warning", "right bottom");
        return false;
    }

    return true;
};


async function deletarProduto(id) {
    const confirmacao = confirm("Tem certeza que deseja excluir este produto?");
    if (!confirmacao) return;

    try {
        const response = await fetch(`/produtos/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include' // Para enviar cookies de sessão
        });

        const resultado = await response.json();

        if (response.ok && resultado.success) {
            notify("Sucesso", "Produto excluído com sucesso!", "success", "right bottom");
            setTimeout(() => window.location.reload(), 1000);
        } else {
            notify("Erro", "Erro ao excluir produto: " + (resultado.message || "Erro desconhecido"), "error", "right bottom");
        }
    } catch (error) {
        console.error("Erro ao excluir produto:", error);
        notify("Erro", "Erro ao excluir produto.", "error", "right bottom");
    }
}



async function atualizarProduto(id) {
    try {
        const response = await fetch(`/produtosContaV/${id}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Erro ao buscar produto');
        }

        const produto = data.data;

        // Preenche os campos do formulário
        document.getElementById('nomeProduto').value = produto.NomeProduto;
        precoInput.value = `R$ ${parseFloat(produto.Valor).toFixed(2).replace('.', ',')}`;
        precoInput.dataset.valorNumerico = (parseFloat(produto.Valor) * 100).toString();
        document.getElementById('quantityProduto').value = produto.Quantidade;
        document.getElementById('categoriaProduto').value = produto.CategoriaId;
        document.getElementById('descriptionboxProduto').value = produto.DescricaoProduto;
        document.getElementById('ativoProduto').checked = produto.Ativo === 1;
        
        if (produto.ImgPath) {
            imagePreview.src = `/imagens/produtos/${produto.ImgPath}`;
        }

        // Mostra o formulário
        formulario.style.display = 'flex';

        // Altera o texto do botão para "Atualizar"
        const submitButton = document.querySelector('.publicar');
        submitButton.textContent = 'Atualizar';

        // Remove o event listener de submit antigo
        novoProdutoForm.removeEventListener('submit', novoProdutoForm._submitHandler);
        
        // Adiciona o novo event listener para atualização
        const submitHandler = async (event) => {
            event.preventDefault();

            if (!validarFormulario()) return;

            const precoNumerico = (parseInt(precoInput.dataset.valorNumerico || '0') / 100).toFixed(2);

            const formData = new FormData();
            formData.append('nomeProduto', document.getElementById('nomeProduto').value);
            formData.append('precoProduto', precoNumerico);
            formData.append('quantityProduto', document.getElementById('quantityProduto').value);
            formData.append('descriptionboxProduto', document.getElementById('descriptionboxProduto').value);
            formData.append('categoriaProduto', document.getElementById('categoriaProduto').value);
            formData.append('ativoProduto', document.getElementById('ativoProduto').checked ? 1 : 0);

            if (imageInput.files[0]) {
                formData.append('imageProduto', imageInput.files[0]);
            }

            try {
                const updateResponse = await fetch(`/produtosContaV/${id}`, {
                    method: 'PUT',
                    body: formData
                });

                const updateResult = await updateResponse.json();

                if (!updateResponse.ok || !updateResult.success) {
                    throw new Error(updateResult.message || 'Erro ao atualizar produto');
                }

                notify("Sucesso", "Produto atualizado com sucesso!", "success", "right bottom");
                setTimeout(() => window.location.reload(), 1000);
            } catch (error) {
                console.error("Erro ao atualizar produto:", error);
                notify("Erro", "Erro ao atualizar produto: " + error.message, "error", "right bottom");
            }
        };
        
        // Armazena a referência do handler para poder removê-lo depois
        novoProdutoForm._submitHandler = submitHandler;
        novoProdutoForm.addEventListener('submit', submitHandler);

    } catch (error) {
        console.error("Erro ao buscar produto:", error);
        notify("Erro", error.message || "Erro ao buscar produto.", "error", "right bottom");
    }
}

window.atualizarProduto = atualizarProduto;


// Certifique-se que a função está disponível globalmente
window.deletarProduto = deletarProduto;







