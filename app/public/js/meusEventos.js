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

  // === Função para carregar eventos favoritos da API ===
  async function carregarEventosSalvos() {
    meusEventosContainer.innerHTML = `<p style="text-align: center; color: #666;">Carregando seus eventos favoritos...</p>`;
    
    try {
      const response = await fetch('/api/favoritos');
      const data = await response.json();
      
      meusEventosContainer.innerHTML = "";
      
      if (!data.success || data.favoritos.length === 0) {
        meusEventosContainer.innerHTML = `
          <p class="sem-eventos">Você ainda não favoritou nenhum evento.</p>
        `;
        return;
      }

      data.favoritos.forEach(evento => {
        const article = document.createElement("article");
        article.classList.add("event-box");
        article.setAttribute('data-evento-id', evento.id);

        const dataEvento = new Date(evento.data_evento).toLocaleDateString('pt-BR');
        const valorEvento = evento.ValorEvento > 0 
          ? `R$ ${parseFloat(evento.ValorEvento).toFixed(2).replace('.', ',')}` 
          : 'Gratuito';

        article.innerHTML = `
          <button class="save-heart heart saved" onclick="toggleSaveEvent(this)" aria-label="Remover dos favoritos"></button>
          <a href="evento/${evento.id}">
            <img src="/imagens/eventos/${evento.ImgPathEvento || 'sem-imagem.jpg'}" alt="${evento.NomeEvento}" class="event-image">
            <h3 class="event-titleT">${evento.NomeEvento}</h3>
            <article class="event-infoo">
              <article class="event-flex">
                <img src="imagens/icon_callender.png"> 
                <p>${dataEvento} às ${evento.hora_evento}</p>
              </article>
              <article class="event-flex">
                <img src="imagens/icon_flag.png">
                <p>${evento.local}</p>
              </article>
              <p class="event-details">${evento.DescricaoEvento.substring(0, 100)}...</p>
              <p class="event-price">${valorEvento}</p>
            </article>
          </a>
        `;
        meusEventosContainer.appendChild(article);
      });
    } catch (error) {
      console.error('Erro ao carregar favoritos:', error);
      meusEventosContainer.innerHTML = `
        <p class="sem-eventos">Erro ao carregar seus eventos favoritos. Tente novamente.</p>
      `;
    }
  }

  // === Função ao clicar em "Meus eventos" ===
btnMeusEventos.addEventListener("click", () => {
    // Verificar se o usuário está logado
    if (!usuario || !usuario.id) {
      alert('Faça login para ver seus eventos!');
      return;
    }

    // Se for vendedor, vai para página de eventos do vendedor
    if (usuario.isVendedor) {
      window.location.href = "/eventosVendedor";
      return;
    }

    // Se for cliente ou qualquer usuário logado, vai para favoritos
    window.location.href = "/meus-eventos-favoritos";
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
