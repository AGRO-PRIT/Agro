const abaProdutos = document.getElementById('abaProdutos');
const abaBoxes = document.getElementById('abaBoxes');

const tituloPrincipal = document.querySelector('.product-header');
const botaoAdicionar = document.getElementById('adicionarProduto');

// Labels do formulário
const labelNome = document.querySelector('label[for="nomeProduto"]');
const labelPreco = document.querySelector('label[for="precoProduto"]');
const labelQuantidade = document.querySelector('label[for="quantityProduto"]');
const labelDescricao = document.querySelector('label[for="descriptionboxProduto"]');

abaBoxes.addEventListener('click', () => {
    // Ativar aba
    abaBoxes.classList.add('ativa');
    abaProdutos.classList.remove('ativa');

    // Alterar títulos e botão
    tituloPrincipal.textContent = 'Minhas Boxes';
    botaoAdicionar.textContent = 'ADICIONAR BOX';

    // Alterar labels
    labelNome.textContent = 'Nome da Box';
    labelPreco.textContent = 'Preço da Box';
    labelQuantidade.textContent = 'Quantidade disponível';
    labelDescricao.textContent = 'Insira uma descrição da sua Box';
});

abaProdutos.addEventListener('click', () => {
    // Ativar aba
    abaProdutos.classList.add('ativa');
    abaBoxes.classList.remove('ativa');

    // Restaurar títulos e botão
    tituloPrincipal.textContent = 'Meus Produtos';
    botaoAdicionar.textContent = 'ADICIONAR PRODUTO';

    // Restaurar labels
    labelNome.textContent = 'Nome do Produto';
    labelPreco.textContent = 'Preço';
    labelQuantidade.textContent = 'Quantidade disponível';
    labelDescricao.textContent = 'Insira uma descrição do seu produto';
});
