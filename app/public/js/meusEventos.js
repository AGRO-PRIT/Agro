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

  // === Função para obter eventos salvos/favoritados do localStorage ===
  function getEventosFavoritos() {
    // Exemplo de estrutura: [{nome, data, local, descricao, imagem, link}, ...]
    const salvos = localStorage.getItem("eventosFavoritos");
    return salvos ? JSON.parse(salvos) : [];
  }

  // === Função para renderizar os eventos salvos ===
  function carregarEventosSalvos() {
    meusEventosContainer.innerHTML = "";
    const eventosSalvos = getEventosFavoritos();

    if (eventosSalvos.length === 0) {
      meusEventosContainer.innerHTML = `
        <p class="sem-eventos">Você ainda não salvou ou favoritou nenhum evento.</p>
      `;
      return;
    }

    eventosSalvos.forEach(evento => {
      const article = document.createElement("article");
      article.classList.add("event-box");

      article.innerHTML = `
        <a href="${evento.link}">
          <img src="${evento.imagem}" alt="Imagem do Evento" class="event-image">
          <h3 class="event-titleT">${evento.nome}</h3>
          <article class="event-infoo">
            <article class="event-flex">
              <img src="imagens/icon_callender.png"> 
              <p>${evento.data}</p>
            </article>
            <article class="event-flex">
              <img src="imagens/icon_flag.png">
              <p>${evento.local}</p>
            </article>
            <p class="event-details">${evento.descricao}</p>
          </article>
        </a>
      `;
      meusEventosContainer.appendChild(article);
    });
  }

  // === Função ao clicar em "Meus eventos" ===
btnMeusEventos.addEventListener("click", () => {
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
    btnVoltar.style.display = "block";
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
    carregarEventosSalvos();
    meusEventosContainer.style.display = "flex";
  });

  // === Função ao clicar em "Voltar" ===
  btnVoltar.addEventListener("click", () => {
    btnVoltar.style.display = "none";
    btnVoltar.setAttribute("aria-hidden", "true");

    // Restaurar título
    tituloEventos.textContent = "EVENTOS EM DESTAQUE";
    tituloEventos.style.textAlign = "center";

    // Restaurar seções originais
    if (eventosContainer) eventosContainer.style.display = "block";
    if (vejaMaisEventos) vejaMaisEventos.style.display = "block";
    if (containerEventos2) containerEventos2.style.display = "block";

    // Esconder container de meus eventos
    meusEventosContainer.style.display = "none";
  });
});

// Função para salvar/favoritar evento
function toggleSaveEvent(heartElement) {
    heartElement.classList.toggle('saved');

    const eventBox = heartElement.closest('.event-box, .event-box1');
    const eventTitle = eventBox.querySelector('.event-titleT, .event-title').innerText;

    let savedEvents = JSON.parse(localStorage.getItem('savedEvents')) || [];

    if (heartElement.classList.contains('saved')) {
        if (!savedEvents.includes(eventTitle)) savedEvents.push(eventTitle);
    } else {
        savedEvents = savedEvents.filter(title => title !== eventTitle);
    }

    localStorage.setItem('savedEvents', JSON.stringify(savedEvents));
}
