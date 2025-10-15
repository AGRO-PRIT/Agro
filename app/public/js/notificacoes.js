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