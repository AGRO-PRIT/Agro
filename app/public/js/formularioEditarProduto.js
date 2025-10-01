const formularioEditar = document.getElementById('formularioEditarProduto');
const formEditar = document.getElementById('editarProdutoForm');
const closeBtnEditar = document.querySelector('#formularioEditarProduto .close');
const imagePreviewEditar = document.getElementById('imagePreviewEditar');
const imageInputEditar = document.getElementById('imageProdutoInputEditar');
const precoInputEditar = document.getElementById('precoProdutoEditar');

let croppedImageBlobEditar = null;

// Formatação do preço (igual ao original)
precoInputEditar.addEventListener("input", function (e) {
    let valor = e.target.value.replace(/\D/g, "");
    valor = valor.replace(/^0+/, '');
    if (valor.length < 3) valor = valor.padStart(3, '0');
    
    const inteiro = valor.slice(0, -2);
    const centavos = valor.slice(-2);
    const inteiroComPonto = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    
    e.target.value = `R$ ${inteiroComPonto},${centavos}`;
    precoInputEditar.dataset.valorNumerico = valor;
});

// Preview da imagem com cropper
imageInputEditar.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const cropperImageEditar = document.getElementById('cropperImageEditar');
            cropperImageEditar.src = event.target.result;
            CropperUtils.showCropperContainer('cropperContainerEditar');
            CropperUtils.hideImagePreview('imagePreviewContainerEditar');
            CropperUtils.initCropper(cropperImageEditar);
        };
        reader.readAsDataURL(file);
    }
});

// Função para abrir o formulário de edição
window.abrirEdicaoProduto = async (id) => {
    try {
        const response = await fetch(`/produtos/${id}`);
        if (!response.ok) throw new Error('Erro ao buscar produto');
        
        const result = await response.json();
        if (!result.success) throw new Error(result.message || "Erro ao carregar produto");

        const produto = result.data;

        // Preencher os campos do formulário
        document.getElementById('nomeProdutoEditar').value = produto.NomeProduto;
        document.getElementById('precoProdutoEditar').value = `R$ ${parseFloat(produto.Valor).toFixed(2).replace('.', ',')}`;
        document.getElementById('precoProdutoEditar').dataset.valorNumerico = (parseFloat(produto.Valor) * 100).toString();
        document.getElementById('quantityProdutoEditar').value = produto.Quantidade;
        document.getElementById('categoriaProdutoEditar').value = produto.CategoriaId;
        document.getElementById('descriptionboxProdutoEditar').value = produto.DescricaoProduto;
        
        // CORREÇÃO: Configurar o checkbox "Ativo" corretamente
        document.getElementById('ativoProdutoEditar').checked = produto.Ativo === 1;
        
        if (produto.ImgPath) {
            imagePreviewEditar.src = `/imagens/produtos/${produto.ImgPath}`;
        }

        // Configura o submit para edição
        formEditar.onsubmit = async (e) => {
            e.preventDefault();

            // Get cropped image if cropper is active
            if (CropperUtils.cropper) {
                croppedImageBlobEditar = await CropperUtils.getCroppedBlob(CropperUtils.cropper);
            }

            const precoNumerico = (parseInt(precoInputEditar.dataset.valorNumerico || '0') / 100).toFixed(2);

            const formData = new FormData();
            formData.append('nomeProduto', document.getElementById('nomeProdutoEditar').value);
            formData.append('precoProduto', precoNumerico);
            formData.append('quantityProduto', document.getElementById('quantityProdutoEditar').value);
            formData.append('descriptionboxProduto', document.getElementById('descriptionboxProdutoEditar').value);
            formData.append('categoriaProduto', document.getElementById('categoriaProdutoEditar').value);
            formData.append('ativoProduto', document.getElementById('ativoProdutoEditar').checked ? 'on' : 'off');

            // Adiciona a imagem se existir
            if (croppedImageBlobEditar) {
                formData.append('imageProduto', croppedImageBlobEditar, 'cropped-image.jpg');
            } else if (imageInputEditar.files[0]) {
                formData.append('imageProduto', imageInputEditar.files[0]);
            }

            try {
                const response = await fetch(`/produtosContaV/${id}`, {
                    method: 'PUT',
                    body: formData
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || 'Erro ao atualizar produto');
                }

                notify("Sucesso", "Produto atualizado com sucesso!", "success", "right bottom");
                window.location.reload();
            } catch (error) {
                console.error('Erro:', error);
                notify("Erro", error.message, "error", "right bottom");
            }
        };

        formularioEditar.style.display = 'flex';


    } catch (error) {
        console.error('Erro:', error);
        alert(error.message);
    }
};

// Fechar o modal
closeBtnEditar.addEventListener('click', () => {
    formularioEditar.style.display = 'none';
});