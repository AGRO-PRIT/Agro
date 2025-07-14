
// const botao = document.getElementById('adicionarProduto');
// const formulario = document.getElementById('formularioProduto');
// const novoProdutoForm = document.getElementById('novoProdutoForm');
// const listaProdutos = document.getElementById('listaProdutos');
// const closeBtn = document.querySelector('.modal-content-Produto .close');

// closeBtn.addEventListener('click', () => {
//     formulario.style.display = 'none';
// });

// botao.addEventListener('click', () => {
//     formulario.style.display = 'flex';
// });

// novoProdutoForm.addEventListener('submit', async (event) => {
//     event.preventDefault();
    
//     const nomeProduto = document.getElementById('nomeProduto').value;
//     const precoProduto = document.getElementById('precoProduto').value;
//     const quantityProduto = document.getElementById('quantityProduto').value;
//     const descriptionboxProduto = document.getElementById('descriptionboxProduto').value;
//     const imageProduto = document.getElementById('imageProduto').files[0];
//     const categoriaProduto = document.getElementById('categoriaProduto').value;

//     // Criar FormData para enviar os dados, incluindo a imagem
//     const formData = new FormData();
//     formData.append('nomeProduto', nomeProduto);
//     formData.append('precoProduto', precoProduto);
//     formData.append('quantityProduto', quantityProduto);
//     formData.append('descriptionboxProduto', descriptionboxProduto);
//     formData.append('categoriaProduto', categoriaProduto);
//     formData.append('imageProduto', imageProduto);

//     try {
//         const response = await fetch('/produtos', {
//             method: 'POST',
//             body: formData
//         });

//         if (!response.ok) {
//             throw new Error('Erro ao cadastrar produto');
//         }

//         const novoProduto = await response.json();

//         // Atualizar a lista de produtos na página
//         const produtoElement = document.createElement('section');
//         produtoElement.classList.add('produto-detalhes');
//         produtoElement.innerHTML = `
//             <article class="produto-image">
//                 <img src="/imagens/${novoProduto.ImgProduto}">
//             </article>
//             <section class="produto-info">
//                 <h2 class="produto-nome">${novoProduto.NomeProduto}</h2>
//                 <p class="produto-preco">R$ ${novoProduto.Valor.toFixed(2)}</p>
//             </section>
//             <section class="produto-Units">
//                 <span class="produto-vendas">${quantityProduto} unidades</span>
//                 <button class="edit-button">EDITAR</button>
//             </section>
//         `;

//         listaProdutos.appendChild(produtoElement);

//         // Limpar o formulário
//         novoProdutoForm.reset();
//         formulario.style.display = 'none';

//     } catch (error) {
//         console.error('Erro:', error);
//         alert('Erro ao cadastrar produto');
//     }
// });


const botao = document.getElementById('adicionarProduto');
const formulario = document.getElementById('formularioProduto');
const novoProdutoForm = document.getElementById('novoProdutoForm');
const listaProdutos = document.getElementById('listaProdutos');
const closeBtn = document.querySelector('.modal-content-Produto .close');
const imagePreview = document.getElementById('imagePreview');
const imageInput = document.getElementById('imageProdutoInput');
const precoInput = document.getElementById('precoProduto');

let valorFormatado = "";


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

// Configuração do preview da imagem
imageInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            imagePreview.src = event.target.result;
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
    
    // Adiciona a imagem se existir
    if (imageInput.files[0]) {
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

        // Recarrega a página para mostrar o novo produto
        window.location.reload();
        
    } catch (error) {
        console.error('Erro:', error);
        alert(error.message || 'Erro ao cadastrar produto');
    }
});

function validarFormulario() {
    const nome = document.getElementById('nomeProduto').value.trim();
    const preco = document.getElementById('precoProduto').value.trim();
    const quantidade = document.getElementById('quantityProduto').value.trim();
    const categoria = document.getElementById('categoriaProduto').value;
    const imagem = imageInput.files[0];

    if (!nome) {
        alert('Por favor, informe o nome do produto');
        return false;
    }

     if (!preco || preco === 'R$ 0,00') {
        alert('Por favor, informe um preço válido');
        return false;
    }

    if (!quantidade || isNaN(parseInt(quantidade))) {
        alert('Por favor, informe uma quantidade válida');
        return false;
    }

    if (!categoria) {
        alert('Por favor, selecione uma categoria');
        return false;
    }

    if (!imagem) {
        alert('Por favor, selecione uma imagem para o produto');
        return false;
    }

    return true;
};


// window.deletarProduto = async function(id) {
//     const confirmacao = confirm("Tem certeza que deseja excluir este produto?");
//     if (!confirmacao) return;

//     try {
//         const response = await fetch(`/produtos/${id}`, {
//             method: 'DELETE',
//             headers: {
//                 'Content-Type': 'application/json'
//             }
//         });

//         const resultado = await response.json();

//         if (response.ok && resultado.success) {
//             alert("Produto excluído com sucesso!");
//             window.location.reload();
//         } else {
//             alert("Erro ao excluir produto: " + (resultado.message || "Erro desconhecido"));
//         }
//     } catch (error) {
//         console.error("Erro ao excluir produto:", error);
//         alert("Erro ao excluir produto.");
//     }
// }

async function deletarProduto(id) {
    const confirmacao = confirm("Tem certeza que deseja excluir este produto?");
    if (!confirmacao) return;

    try {
        const response = await fetch(`/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include' // Para enviar cookies de sessão
        });

        const resultado = await response.json();

        if (response.ok && resultado.success) {
            alert("Produto excluído com sucesso!");
            window.location.reload();
        } else {
            alert("Erro ao excluir produto: " + (resultado.message || "Erro desconhecido"));
        }
    } catch (error) {
        console.error("Erro ao excluir produto:", error);
        alert("Erro ao excluir produto.");
    }
}

// Certifique-se que a função está disponível globalmente
window.deletarProduto = deletarProduto;



// async function deletarProduto(id) {
//     const confirmacao = confirm("Tem certeza que deseja excluir este produto?");
//     if (!confirmacao) return;

//     try {
//         const response = await fetch(`/produtos/${id}`, {
//             method: 'DELETE',
//             headers: {
//                 'Content-Type': 'application/json'
//             }
//         });

//         const resultado = await response.json();

//         if (response.ok && resultado.success) {
//             alert("Produto excluído com sucesso!");
//             window.location.reload(); // Atualiza a lista de produtos
//         } else {
//             alert("Erro ao excluir produto: " + (resultado.message || "Erro desconhecido"));
//         }
//     } catch (error) {
//         console.error("Erro ao excluir produto:", error);
//         alert("Erro ao excluir produto.");
//     }
// };



// document.getElementById('imageProdutoInput').addEventListener('change', function(e) {
//     const file = e.target.files[0];
//     if (file) {
//         const reader = new FileReader();
//         reader.onload = function(event) {
//             document.getElementById('imagePreview').src = event.target.result;
//         };
//         reader.readAsDataURL(file);
//     }
// });

// document.getElementById('novoProdutoForm').addEventListener('submit', async function(e) {
//     e.preventDefault();
    
//     const formData = new FormData();
//     formData.append('nomeProduto', document.getElementById('nomeProduto').value);
//     formData.append('precoProduto', document.getElementById('precoProduto').value);
//     formData.append('quantityProduto', document.getElementById('quantityProduto').value);
//     formData.append('descriptionboxProduto', document.getElementById('descriptionboxProduto').value);
//     formData.append('categoriaProduto', document.getElementById('categoriaProduto').value);
    
//     const imageInput = document.getElementById('imageProdutoInput');
//     if (imageInput.files[0]) {
//         formData.append('imageProduto', imageInput.files[0]);
//     }

//     try {
//         const response = await fetch('/api/produtos', {
//             method: 'POST',
//             body: formData
//         });

//         if (response.ok) {
//             alert('Produto cadastrado com sucesso!');
//             location.reload();
//         } else {
//             const error = await response.json();
//             alert('Erro: ' + error.message);
//         }
//     } catch (error) {
//         console.error('Erro:', error);
//         alert('Erro ao cadastrar produto');
//     }
// });


// document.getElementById('novoProdutoForm').addEventListener('submit', async function(e) {
//     e.preventDefault();
    
//     const formData = new FormData();
//     formData.append('nomeProduto', document.getElementById('nomeProduto').value);
//     formData.append('precoProduto', document.getElementById('precoProduto').value);
//     formData.append('categoriaProduto', document.getElementById('categoriaProduto').value);
//     formData.append('quantityProduto', document.getElementById('quantityProduto').value);
//     formData.append('descriptionboxProduto', document.getElementById('descriptionboxProduto').value);
    
//     const imageInput = document.getElementById('imageProdutoInput');
//     if (imageInput.files[0]) {
//         formData.append('imageProduto', imageInput.files[0]);
//     }

//     try {
//         const response = await fetch('/api/produtos', {
//             method: 'POST',
//             body: formData
//         });

//         if (response.ok) {
//             alert('Produto cadastrado com sucesso!');
//             location.reload();
//         } else {
//             const error = await response.json();
//             alert('Erro: ' + error.message);
//         }
//     } catch (error) {
//         console.error('Erro:', error);
//         alert('Erro ao cadastrar produto');
//     }
// });











// const botao = document.getElementById('adicionarProduto');
// const formulario = document.getElementById('formularioProduto');
// const novoProdutoForm = document.getElementById('novoProdutoForm');
// const listaProdutos = document.getElementById('listaProdutos');
// const closeBtn = document.querySelector('.modal-content-Produto .close');

// closeBtn.addEventListener('click', () => {
//     formulario.style.display = 'none';
// });

// botao.addEventListener('click', () => {
//     formulario.style.display = 'flex';
// });

// novoProdutoForm.addEventListener('submit', (event) => {
//     event.preventDefault();
    
//     const nomeProduto = document.getElementById('nomeProduto').value;
//     const precoProduto = document.getElementById('precoProduto').value;
//     const quantityProduto = document.getElementById('quantityProduto').value;
//     const descriptionboxProduto = document.getElementById('descriptionboxProduto').value;
//     const imageProduto = document.getElementById('imageProduto').value;

//     const novoProduto = document.createElement('section');
//     novoProduto.classList.add('produto-detalhes');
//     novoProduto.innerHTML = `
//             <article class="produto-image">
//                 <img src="${imageProduto}">
//             </article>
//             <section class="produto-info">
//                 <h2 class="produto-nome">${nomeProduto}</h2>
//                 <p class="produto-preco">${precoProduto}</p>
//             </section>
//             <section class="produto-Units">
//                 <span class="produto-vendas">${quantityProduto}</span>
//                 <button class="edit-button">EDITAR</button>
//             </section>
//     `;

//     listaCartoes.appendChild(novoProduto);

//     // Limpar o formulário
//     document.getElementById('nomeProduto').value = '';
//     document.getElementById('precoProduto').value = '';
//     document.getElementById('quantityProduto').value = '';
//     document.getElementById('descriptionboxProduto').value = '';
//     document.getElementById('imageProduto').value = '';
//     document.getElementById('descriptionboxProduto').value = '';
//     formulario.style.display = 'none';
// });
