// Atualizar contadores a cada 30 segundos
setInterval(carregarContadores, 30000);

// Notificações em tempo real (opcional)
function iniciarWebSocket() {
    const socket = new WebSocket(`ws://${window.location.host}/vendas`);
    
    socket.onmessage = function(event) {
        const data = JSON.parse(event.data);
        if (data.type === 'pedido-atualizado') {
            carregarContadores();
            // Recarregar a página se estiver na mesma seção
            if (data.status === '<%= statusAtual %>') {
                location.reload();
            }
        }
    };
}

// Iniciar WebSocket se suportado
if (typeof WebSocket !== 'undefined') {
    iniciarWebSocket();
}