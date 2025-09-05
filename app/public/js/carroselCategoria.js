(function () {
  // Inicializa um carrossel a partir do elemento <section class="categoria-section"> passado
  function initSection(section) {
    if (!section) return;

    const container = section.querySelector('.carousel-container');
    const carousel = section.querySelector('.carousel'); // elemento interno com os itens
    const translateTarget = carousel || container; // onde aplicar a transform
    const indicators = Array.from(section.querySelectorAll('.indicator'));
    const prevBtn = section.querySelector('.prev');
    const nextBtn = section.querySelector('.next');

    if (!container || !translateTarget) return;
    if (!indicators.length) {
      // se não há indicadores, cria 1 para evitar divisões por 0
      // (normalmente seu EJS já gera indicators).
      return;
    }

    let currentIndex = 0;

    function updateCarousel() {
      const pageWidth = container.clientWidth;
      translateTarget.style.transition = 'transform 0.4s ease';
      translateTarget.style.transform = `translateX(-${currentIndex * pageWidth}px)`;

      indicators.forEach((ind, i) => ind.classList.toggle('active', i === currentIndex));

      // opcional: desabilita botões se estiver no começo/fim (se preferir loop, comente)
      if (prevBtn) prevBtn.disabled = currentIndex === 0;
      if (nextBtn) nextBtn.disabled = currentIndex === indicators.length - 1;
    }

    // Eventos dos botões
    nextBtn?.addEventListener('click', () => {
      currentIndex = Math.min(currentIndex + 1, indicators.length - 1);
      updateCarousel();
    });

    prevBtn?.addEventListener('click', () => {
      currentIndex = Math.max(currentIndex - 1, 0);
      updateCarousel();
    });

    // Eventos dos indicadores
    indicators.forEach((ind, idx) => {
      ind.addEventListener('click', () => {
        currentIndex = idx;
        updateCarousel();
      });
    });

    // Swipe (touch) simples
    let startX = 0;
    let moveX = 0;
    translateTarget.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });

    translateTarget.addEventListener('touchmove', (e) => {
      moveX = e.touches[0].clientX;
    }, { passive: true });

    translateTarget.addEventListener('touchend', () => {
      const diff = startX - moveX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) { // swipe left
          currentIndex = Math.min(currentIndex + 1, indicators.length - 1);
        } else { // swipe right
          currentIndex = Math.max(currentIndex - 1, 0);
        }
        updateCarousel();
      }
      startX = moveX = 0;
    });

    // Responsivo
    window.addEventListener('resize', updateCarousel);

    // Inicializa visual
    updateCarousel();
  }

  // Inicializa todos os carrosséis da página automaticamente
  function inicializarTodos() {
    document.querySelectorAll('.categoria-section').forEach(section => {
      initSection(section);
    });
  }

  // Expõe a função global (compatibilidade com chamadas inline)
  window.inicializarCarrossel = function (sectionClassOrElem) {
    if (!sectionClassOrElem) return;
    if (typeof sectionClassOrElem === 'string') {
      // aceita tanto 'categoria-section' quanto 'nomedaclasse'
      const el = document.querySelector('.' + sectionClassOrElem);
      if (el) initSection(el);
    } else if (sectionClassOrElem instanceof Element) {
      initSection(sectionClassOrElem);
    } else {
      // tenta selecionar como string mesmo assim
      const el = document.querySelector(sectionClassOrElem);
      if (el) initSection(el);
    }
  };

  document.addEventListener('DOMContentLoaded', inicializarTodos);
})();


