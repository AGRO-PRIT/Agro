document.addEventListener('DOMContentLoaded', function() {
    const carousel = document.querySelector('.carouselEvent');
    const indicators = document.querySelectorAll('.indicator');
    const prevBtn = document.querySelector('.carousel-control.prev');
    const nextBtn = document.querySelector('.carousel-control.next');

    if (!carousel || !indicators.length || !prevBtn || !nextBtn) {
        console.log('Elementos do carrossel não encontrados');
        return;
    }

    let currentIndex = 0;

    function updateCarousel() {
        const firstItem = carousel.querySelector('.carousel-itemE');
        if (!firstItem) return;
        
        const itemWidth = firstItem.offsetWidth;
        carousel.style.transform = `translateX(-${currentIndex * itemWidth}px)`;
        
        indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === currentIndex);
        });
    }

    nextBtn.addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % indicators.length;
        updateCarousel();
    });

    prevBtn.addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + indicators.length) % indicators.length;
        updateCarousel();
    });

    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
            currentIndex = index;
            updateCarousel();
        });
    });

    updateCarousel();
});