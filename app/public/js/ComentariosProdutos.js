function adicionarComentario() {
  const input = document.getElementById("novoComentario");
  const texto = input.value.trim();

  const files = [
    document.getElementById("imagem1").files[0],
    document.getElementById("imagem2").files[0],
    document.getElementById("imagem3").files[0]
  ].filter(Boolean);

  if (texto === "" && files.length === 0) return;

  const novo = document.createElement("article");
  novo.classList.add("tabelaC2");
  novo.innerHTML = `
      <article class="avaliation-cliente3">
          <article class="avaliation-imagem">
              <img src="imagens/icon_user.png">
          </article>
          <article class="avaliation-cliente2">
              <h1 class="titleCliente">Você</h1>
              <h3 class="dt-tittleA">★★★★★</h3>
          </article>
          <article class="menu-dots">
            <span class="dots">&#8942;</span>
            <ul class="dropdown">
                <li onclick="apagarComentario(this)">Apagar</li>
                <li onclick="denunciarComentario(this)">Denunciar</li>
            </ul>
          </article>
      </article>
      <p>${texto}</p>
      <article class="imagens-comentario"></article>
  `;

  // insere as imagens se existirem
  if (files.length > 0) {
    const container = novo.querySelector(".imagens-comentario");
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = function(e) {
        const img = document.createElement("img");
        img.classList.add("imagemTabelaC2");
        img.src = e.target.result;
        container.appendChild(img);
      };
      reader.readAsDataURL(file);
    });
  }

  // pega o container de comentários
  const containerComentarios = document.getElementById("containerComentarios");
  if (!containerComentarios) return;

  // insere o novo comentário no final
  containerComentarios.appendChild(novo);

  // limpar campos
  input.value = "";
  document.getElementById("imagem1").value = "";
  document.getElementById("imagem2").value = "";
  document.getElementById("imagem3").value = "";

 
  ["label1", "label2", "label3"].forEach(labelId => {
    const label = document.getElementById(labelId);
    if (label) label.classList.remove("verde");
  });
}

function ativarVerde(inputId, labelId) {
  const input = document.getElementById(inputId);
  const label = document.getElementById(labelId);

  input.addEventListener("change", () => {
    if (input.files.length > 0) {
      label.classList.add("verde"); 
    } else {
      label.classList.remove("verde"); 
    }
  });
}

ativarVerde("imagem1", "label1");
ativarVerde("imagem2", "label2");
ativarVerde("imagem3", "label3");