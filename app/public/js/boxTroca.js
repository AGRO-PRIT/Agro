document.addEventListener('DOMContentLoaded', function () {
    const btnBoxProntas = document.getElementById('btnBoxProntas');
    const btnProdutos = document.getElementById('btnProdutos');

    const filtroCarrosel = document.querySelector('#secaoProdutos > section:first-child');
    const suaBox = document.getElementById('suaBox');
    const boxEscolhida = document.getElementById('boxEscolhida');

    const carroselProdutos = document.getElementById('carroselBoxProdutos');
    const carroselBoxPronto = document.getElementById('carroselBoxPronto');

    function atualizarCarrossel(carrosselElement) {
        if (carrosselElement && carrosselElement.swiper) {
            carrosselElement.swiper.update();
        }
    }

    function mostrarProdutos() {
        filtroCarrosel.classList.remove('ocultar');
        suaBox.style.display = 'block';
        boxEscolhida.style.display = 'none';
        carroselProdutos.style.display = 'block';
        carroselBoxPronto.style.display = 'none';
        atualizarCarrossel(carroselProdutos);

        // Atualiza cores dos títulos
        btnProdutos.classList.add('ativo');
        btnBoxProntas.classList.remove('ativo');
    }

    function mostrarBoxProntas() {
        filtroCarrosel.classList.add('ocultar');
        suaBox.style.display = 'none';
        boxEscolhida.style.display = 'block';
        carroselProdutos.style.display = 'none';
        carroselBoxPronto.style.display = 'block';
        inicializarCarrosselBoxProntas();
        atualizarCarrossel(carroselBoxPronto);

        // Atualiza cores dos títulos
        btnBoxProntas.classList.add('ativo');
        btnProdutos.classList.remove('ativo');
    }

    btnBoxProntas.addEventListener('click', mostrarBoxProntas);
    btnProdutos.addEventListener('click', mostrarProdutos);

    // Inicializa no estado de produtos
    mostrarProdutos();

    function inicializarCarrosselBoxProntas() {
        const pages = document.querySelectorAll('#carroselBoxPronto .pagina');
        const prevButtonBox = document.querySelector('#carroselBoxPronto .carousel-control.prev');
        const nextButtonBox = document.querySelector('#carroselBoxPronto .carousel-control.next');
        const indicatorsBox = document.querySelectorAll('#carroselBoxPronto .indicator');
        let currentPageBox = 0;

        if (pages.length === 0 || prevButtonBox.dataset.iniciado) return;

        prevButtonBox.dataset.iniciado = "true";

        pages.forEach(page => page.classList.remove('active'));
        indicatorsBox.forEach(ind => ind.classList.remove('active'));
        pages[currentPageBox].classList.add('active');
        indicatorsBox[currentPageBox].classList.add('active');

        function showPageBox(indexBox) {
            pages[currentPageBox].classList.remove('active');
            indicatorsBox[currentPageBox].classList.remove('active');
            pages[currentPageBox].classList.add('prev');

            currentPageBox = indexBox;

            pages[currentPageBox].classList.add('active');
            indicatorsBox[currentPageBox].classList.add('active');

            setTimeout(() => {
                pages.forEach(page => page.classList.remove('prev'));
            }, 600);
        }

        prevButtonBox.addEventListener('click', () => {
            const prevPageBox = (currentPageBox - 1 + pages.length) % pages.length;
            showPageBox(prevPageBox);
        });

        nextButtonBox.addEventListener('click', () => {
            const nextPageBox = (currentPageBox + 1) % pages.length;
            showPageBox(nextPageBox);
        });

        indicatorsBox.forEach((indicator, indexBox) => {
            indicator.addEventListener('click', () => {
                showPageBox(indexBox);
            });
        });
    }
});
