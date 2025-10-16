document.addEventListener("DOMContentLoaded", () => {
  const abaProdutos = document.getElementById("abaProdutos");
  const abaBoxes = document.getElementById("abaBoxes");

  const listaProdutos = document.getElementById("listaProdutos");
  const listaBoxes = document.getElementById("listaBoxes");

  const btnAdicionarProduto = document.getElementById("btnAdicionarProduto");
  const btnAdicionarBox = document.getElementById("btnAdicionarBox");

  const formProduto = document.getElementById("formularioProduto");
  const formBox = document.getElementById("formularioBox");

  const titleDetails2 = document.getElementById("subTitulo"); // Subtítulo a ser alterado

  function ativarAba(tipo) {
    if (tipo === "produtos") {
      abaProdutos.classList.add("ativa");
      abaBoxes.classList.remove("ativa");

      listaProdutos.style.display = "block";
      listaBoxes.style.display = "none";

      btnAdicionarProduto.style.display = "inline-block";
      btnAdicionarBox.style.display = "none";

      formProduto.style.display = "none";
      formBox.style.display = "none";

      // Atualiza o subtítulo
      titleDetails2.textContent = "Vendas";
    } else {
      abaBoxes.classList.add("ativa");
      abaProdutos.classList.remove("ativa");

      listaBoxes.style.display = "block";
      listaProdutos.style.display = "none";

      btnAdicionarProduto.style.display = "none";
      btnAdicionarBox.style.display = "inline-block";

      formProduto.style.display = "none";
      formBox.style.display = "none";

      // Atualiza o subtítulo
      titleDetails2.textContent = "Box assinadas";
    }
  }

  // Clique nas abas
  abaProdutos.addEventListener("click", () => ativarAba("produtos"));
  abaBoxes.addEventListener("click", () => ativarAba("boxes"));

  // Clique nos botões de adicionar
  btnAdicionarProduto.addEventListener("click", () => {
    formProduto.style.display = "flex";
    formBox.style.display = "none";
  });

  btnAdicionarBox.addEventListener("click", () => {
    formBox.style.display = "flex";
    formProduto.style.display = "none";
  });

  // Fecha formulário de Box ao clicar no "X"
  const fecharBox = document.querySelector('#formularioBox .close2');
  fecharBox.addEventListener('click', () => {
    formBox.style.display = 'none';
  });
});
