document.addEventListener("DOMContentLoaded", () => {
  const btnMeusEventos = document.getElementById("btnMeusEventos");
  const btnVoltar = document.getElementById("btnVoltarEV");
  const tituloEventos = document.getElementById("tituloEventos");
  const eventosContainer = document.getElementById("eventosContainer");
  const vejaMaisEventos = document.querySelector(".see-more");
  const containerEventos2 = document.querySelector(".container-eventos2");
  const titleArea = document.querySelector(".title-area");

  // Cria container para os eventos salvos/favoritados
  const meusEventosContainer = document.createElement("section");
  meusEventosContainer.id = "meusEventosContainer";
  meusEventosContainer.classList.add("featured-events-boxes");
  meusEventosContainer.style.display = "none";
  titleArea.parentNode.insertBefore(meusEventosContainer, vejaMaisEventos);

  // === Função para obter eventos favoritos do banco ===
  async function getEventosFavoritos() {
    try {
      const response = await fetch('/api/favoritos');
      const data = await response.json();
      return data.success ? data.favoritos : [];
    } catch (error) {
      console.error('Erro ao buscar favoritos:', error);
      return [];
    }
  }

  // === Função para renderizar os eventos salvos ===
  async function carregarEventosSalvos() {
    meusEventosContainer.innerHTML = "";
    const eventosSalvos = await getEventosFavoritos();

    if (eventosSalvos.length === 0) {
      meusEventosContainer.innerHTML = `
        <p class="sem-eventos">Você ainda não salvou ou favoritou nenhum evento.</p>
      `;
      return;
    }

    eventosSalvos.forEach(evento => {
      const article = document.createElement("article");
      article.classList.add("event-box");

      // Formatar data
      const dataEvento = new Date(evento.data_evento).toLocaleDateString('pt-BR');
      const imagemSrc = evento.ImgPathEvento ? `/imagens/eventos/${evento.ImgPathEvento}` : 'imagens/sem-imagem.jpg';

      article.innerHTML = `
        <a href="/evento2/${evento.id}">
          <img src="${imagemSrc}" alt="Imagem do Evento" class="event-image">
          <h3 class="event-titleT">${evento.NomeEvento}</h3>
          <article class="event-infoo">
            <article class="event-flex">
              <img src="imagens/icon_callender.png"> 
              <p>${dataEvento}</p>
            </article>
            <article class="event-flex">
              <img src="imagens/icon_flag.png">
              <p>${evento.local}</p>
            </article>
            <p class="event-details">${evento.DescricaoEvento}</p>
          </article>
        </a>
      `;
      meusEventosContainer.appendChild(article);
    });
  }

  // === Função ao clicar em "Meus eventos" ===
btnMeusEventos.addEventListener("click", async () => {
    // New logic based on user login and role
    if (!usuario || !usuario.id) {
      meusEventosContainer.innerHTML = `
        <p class="sem-eventos">faça o login como consumidor para ver seus eventos favoritados</p>
      `;
      meusEventosContainer.style.display = "flex";

      btnVoltar.style.display = "block";
      btnVoltar.setAttribute("aria-hidden", "false");
      titleArea.appendChild(btnVoltar);
      tituloEventos.textContent = "MEUS EVENTOS";
      tituloEventos.style.textAlign = "left";

      if (eventosContainer) eventosContainer.style.display = "none";
      if (vejaMaisEventos) vejaMaisEventos.style.display = "none";
      if (containerEventos2) containerEventos2.style.display = "none";

      return;
    }

    if (usuario.isVendedor) {
      window.location.href = "/eventosVendedor";
      return;
    }

    // If user is client, keep current behavior
    btnVoltar.style.display = "grid";
    btnVoltar.setAttribute("aria-hidden", "false");
    titleArea.appendChild(btnVoltar); // coloca logo abaixo do título

    // Alterar título
    tituloEventos.textContent = "MEUS EVENTOS";
    tituloEventos.style.textAlign = "left";

    // Ocultar conteúdo original
    if (eventosContainer) eventosContainer.style.display = "none";
    if (vejaMaisEventos) vejaMaisEventos.style.display = "none";
    if (containerEventos2) containerEventos2.style.display = "none";

    // Mostrar eventos salvos
    await carregarEventosSalvos();
    meusEventosContainer.style.display = "grid";
  });

  // === Função ao clicar em "Voltar" ===
  btnVoltar.addEventListener("click", () => {
    btnVoltar.style.display = "none";
    btnVoltar.setAttribute("aria-hidden", "true");

    // Restaurar título
    tituloEventos.textContent = "EVENTOS EM DESTAQUE";
    tituloEventos.style.textAlign = "center";

    // Restaurar seções originais
    if (eventosContainer) eventosContainer.style.display = "grid";
    if (vejaMaisEventos) vejaMaisEventos.style.display = "block";
    if (containerEventos2) containerEventos2.style.display = "block";

    // Esconder container de meus eventos
    meusEventosContainer.style.display = "none";
  });
});


