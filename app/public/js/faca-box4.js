document.addEventListener('DOMContentLoaded', () => {
    const botoesSelecao = document.querySelectorAll('.selecaoEnderess');

    botoesSelecao.forEach(botao => {
        botao.addEventListener('click', () => {
            // Remove seleção anterior
            document.querySelectorAll('.InteriorEnderecos').forEach(secao => {
                secao.classList.remove('selecionado');
                const btn = secao.querySelector('.selecaoEnderess');
                btn.textContent = 'SELECIONAR';
            });

            // Marca a seção clicada
            const secaoAtual = botao.closest('.InteriorEnderecos');
            secaoAtual.classList.add('selecionado');
            botao.textContent = 'SELECIONADO';
        });
    });
});
