const todosProdutos = document.querySelector(".todos-produtos");
const produtos = document.querySelectorAll(".box-produto");
const btnPrev = document.querySelector(".carousel-control.prev");
const btnNext = document.querySelector(".carousel-control.next");

let currentPage = 0;
const itemsPerPage = 5;
const totalItems = produtos.length;
const totalPages = Math.ceil(totalItems / itemsPerPage);

// Ajusta a largura do container de todos os produtos
todosProdutos.style.display = "flex";
todosProdutos.style.gap = "17px";
todosProdutos.style.transition = "transform 0.6s ease-in-out";

// Ajusta cada produto para ocupar 1/5 da largura visível do carrossel
produtos.forEach(produto => {
  produto.style.flex = `0 0 calc(${10 / itemsPerPage}% - ${17 * (itemsPerPage - 1) / itemsPerPage}px)`;
});

// Função para atualizar a posição do carrossel
function atualizarCarrossel() {
  // Calcula quantos itens restam na última página
  const itensNaPagina = (currentPage === totalPages - 1) 
    ? totalItems - (itemsPerPage * (totalPages - 1)) 
    : itemsPerPage;

  // Calcula deslocamento proporcional à quantidade de itens
  const deslocamento = currentPage === totalPages - 1 
    ? -((totalItems - itensNaPagina) / totalItems * 100) 
    : -(currentPage * 100);

  todosProdutos.style.transform = `translateX(${deslocamento}%)`;
}

// Avança para a próxima página
btnNext.addEventListener("click", () => {
  if (currentPage < totalPages - 1) {
    currentPage++;
  } else {
    currentPage = 0; // volta para o início
  }
  atualizarCarrossel();
});

// Volta para a página anterior
btnPrev.addEventListener("click", () => {
  if (currentPage > 0) {
    currentPage--;
  } else {
    currentPage = totalPages - 1; // volta para o fim
  }
  atualizarCarrossel();
});

// Inicializa o carrossel
atualizarCarrossel();
