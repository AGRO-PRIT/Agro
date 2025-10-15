// Função para alterar status da notificação
function alternarStatus(id, acao) {
    fetch(`/notificacoes/${id}/status`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ acao })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            location.reload(); // Recarrega a página para atualizar o status
        }
    })
    .catch(error => {
        console.error('Erro ao alterar status:', error);
    });
<<<<<<< HEAD
});

document.addEventListener('DOMContentLoaded', () => {
    const menu = document.getElementById('menuFiltro');
    const overlay = document.createElement('div');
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
=======
}

// Função para aplicar filtros
function aplicarFiltros() {
    const params = new URLSearchParams();
    
    // Status
    const status = document.querySelector('input[name="status"]:checked');
    if (status) params.append('status', status.value);
    
    // Tempo
    const tempo = document.querySelector('input[name="tempo"]:checked');
    if (tempo) params.append('tempo', tempo.value);
    
    // Data personalizada
    const dataPersonalizada = document.querySelector('input[name="dataPersonalizada"]').value;
    if (dataPersonalizada) params.append('dataPersonalizada', dataPersonalizada);
    
    // Ordem
    const ordem = document.querySelector('input[name="ordem"]:checked');
    if (ordem) params.append('ordem', ordem.value);
    
    // Redireciona com os filtros
    window.location.href = `/notificacoes?${params.toString()}`;
}

// Função para limpar filtros
function limparFiltros() {
    window.location.href = '/notificacoes';
}

// Função para contar notificações não lidas (para usar na navbar)
function contarNotificacoesNaoLidas() {
    fetch('/api/notificacoes/nao-lidas')
    .then(response => response.json())
    .then(data => {
        const badge = document.querySelector('.notification-badge');
        if (badge && data.total > 0) {
            badge.textContent = data.total;
            badge.style.display = 'block';
        } else if (badge) {
            badge.style.display = 'none';
        }
    })
    .catch(error => {
        console.error('Erro ao contar notificações:', error);
    });
}

// Chama a função ao carregar a página
document.addEventListener('DOMContentLoaded', contarNotificacoesNaoLidas);
>>>>>>> a2ce912252f8ea28a18501ee3bfc3eb0c5895cd3
