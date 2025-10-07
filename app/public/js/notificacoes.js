document.querySelectorAll('.toggle-status').forEach((botao) => {
    botao.addEventListener('click', (e) => {
        e.preventDefault();

        // Pega o próximo artigo relacionado ao botão
        const card = botao.nextElementSibling;

        if (!card.classList.contains('notification-card')) return;

        // Alterna entre "lida" e "não lida"
        if (card.classList.contains('nao-lida')) {
            card.classList.remove('nao-lida');
            card.classList.add('lida');
            botao.textContent = 'Marcar como não lida';
        } else {
            card.classList.remove('lida');
            card.classList.add('nao-lida');
            botao.textContent = 'Marcar como lida';
        }
    });
});