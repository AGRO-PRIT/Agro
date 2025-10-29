const todosProdutos = document.querySelector(".todos-produtos");
const produtos = document.querySelectorAll(".box-produto");
const btnPrev = document.querySelector(".carousel-control.prev");
const btnNext = document.querySelector(".carousel-control.next");

let currentPage = 0;
const itemsPerPage = 5;
const totalItems = produtos.length;
const totalPages = Math.ceil(totalItems / itemsPerPage);



// Cada produto ocupa exatamente 1/5 da área visível

// Função para atualizar a posição do carrossel
function atualizarCarrossel() {
  // deslocamento em pixels relativo ao número de itens por página
  const deslocamento = -(currentPage * (100 / totalPages));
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
