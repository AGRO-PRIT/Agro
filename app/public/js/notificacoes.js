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

document.addEventListener('DOMContentLoaded', () => {
    const menu = document.getElementById('menuFiltro');
    const overlay = document.createElement('section');
    overlay.id = 'filterOverlay';
    document.body.appendChild(overlay);

    const inputData = document.getElementById('data-personalizada');
    const radiosTempo = document.querySelectorAll('input[name="tempo"]');

    // Ocultar campo de data no início
    if (inputData) inputData.style.display = 'none';

    // Mostrar campo de data apenas quando "Personalizado" for selecionado
    radiosTempo.forEach(radio => {
        radio.addEventListener('change', () => {
            if (radio.value === 'personalizado' && radio.checked) {
                inputData.style.display = 'block';
            } else {
                inputData.style.display = 'none';
                inputData.value = ''; // limpa data se mudar de opção
            }
        });
    });

    // Abrir e fechar menu
    window.menuFiltro = function() {
        if (menu.classList.contains('openF')) {
            fecharFiltro();
        } else {
            abrirFiltro();
        }
    };

    // Aplicar filtros
    window.aplicarFiltro = function() {
        const filtros = {
            read: document.querySelector('input[name="read"]:checked')?.value || null,
            tempo: document.querySelector('input[name="tempo"]:checked')?.value || null,
            ordem: document.querySelector('input[name="ordem"]:checked')?.value || null,
            data: inputData?.value || null
        };
        console.log('Filtros aplicados:', filtros);
        fecharFiltro();
    };

    // Fechar filtro ao clicar fora
    overlay.addEventListener('click', fecharFiltro);

    // Fechar com ESC
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' || e.key === 'Esc') fecharFiltro();
    });

    function abrirFiltro() {
        menu.classList.add('openF');
        overlay.style.display = 'block';
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
    }

    function fecharFiltro() {
        menu.classList.remove('openF');
        overlay.style.display = 'none';
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
    }
});
