
const botao = document.getElementById('adicionarProduto');
const formulario = document.getElementById('formularioProduto');
const novoProdutoForm = document.getElementById('novoProdutoForm');
const listaProdutos = document.getElementById('listaProdutos');
const closeBtn = document.querySelector('.modal-content-Produto .close');

closeBtn.addEventListener('click', () => {
    formulario.style.display = 'none';
});

botao.addEventListener('click', () => {
    formulario.style.display = 'flex';
});

novoProdutoForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    
    const nomeProduto = document.getElementById('nomeProduto').value;
    const precoProduto = document.getElementById('precoProduto').value;
    const quantityProduto = document.getElementById('quantityProduto').value;
    const descriptionboxProduto = document.getElementById('descriptionboxProduto').value;
    const imageProduto = document.getElementById('imageProduto').files[0];
    const categoriaProduto = document.getElementById('categoriaProduto').value;

    // Criar FormData para enviar os dados, incluindo a imagem
    const formData = new FormData();
    formData.append('nomeProduto', nomeProduto);
    formData.append('precoProduto', precoProduto);
    formData.append('quantityProduto', quantityProduto);
    formData.append('descriptionboxProduto', descriptionboxProduto);
    formData.append('categoriaProduto', categoriaProduto);
    formData.append('imageProduto', imageProduto);

    try {
        const response = await fetch('/produtos', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error('Erro ao cadastrar produto');
        }

        const novoProduto = await response.json();

        // Atualizar a lista de produtos na página
        const produtoElement = document.createElement('section');
        produtoElement.classList.add('produto-detalhes');
        produtoElement.innerHTML = `
            <article class="produto-image">
                <img src="/uploads/${novoProduto.ImgProduto}">
            </article>
            <section class="produto-info">
                <h2 class="produto-nome">${novoProduto.NomeProduto}</h2>
                <p class="produto-preco">R$ ${novoProduto.Valor.toFixed(2)}</p>
            </section>
            <section class="produto-Units">
                <span class="produto-vendas">${quantityProduto} unidades</span>
                <button class="edit-button">EDITAR</button>
            </section>
        `;

        listaProdutos.appendChild(produtoElement);

        // Limpar o formulário
        novoProdutoForm.reset();
        formulario.style.display = 'none';

    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao cadastrar produto');
    }
});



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
