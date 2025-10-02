(function() {
    // ===== Desktop =====
    const grupoDadosDesktop = document.getElementById('grupo-dados');
    const grupoEnderecoDesktop = document.getElementById('grupo-endereco');
    const btnProximoDesktop = document.getElementById('btn-proximo');
    const btnVoltarDesktop = document.getElementById('btn-voltar');

    if(btnProximoDesktop && btnVoltarDesktop && grupoDadosDesktop && grupoEnderecoDesktop) {
        btnProximoDesktop.addEventListener('click', () => {
            grupoDadosDesktop.style.display = 'none';
            grupoEnderecoDesktop.style.display = 'block';
        });

        btnVoltarDesktop.addEventListener('click', () => {
            grupoEnderecoDesktop.style.display = 'none';
            grupoDadosDesktop.style.display = 'block';
        });
    }

    // ===== Mobile =====
    const grupoDadosMobile = document.getElementById('grupo-dados-mobile');
    const grupoEnderecoMobile = document.getElementById('grupo-endereco-mobile');
    const btnProximoMobile = document.getElementById('btn-proximo-mobile');
    const btnVoltarMobile = document.getElementById('btn-voltar-mobile');

    if(btnProximoMobile && btnVoltarMobile && grupoDadosMobile && grupoEnderecoMobile) {
        btnProximoMobile.addEventListener('click', () => {
            grupoDadosMobile.style.display = 'none';
            grupoEnderecoMobile.style.display = 'block';
            grupoEnderecoMobile.scrollIntoView({ behavior: 'smooth' });
        });

        btnVoltarMobile.addEventListener('click', () => {
            grupoEnderecoMobile.style.display = 'none';
            grupoDadosMobile.style.display = 'block';
            grupoDadosMobile.scrollIntoView({ behavior: 'smooth' });
        });
    }
})();
