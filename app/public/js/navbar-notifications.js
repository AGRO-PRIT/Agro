// Carregar notificações no hover
document.addEventListener('DOMContentLoaded', function() {
    const notificationSection = document.querySelector('.Notificacao');
    const tooltip = document.querySelector('#notification-tooltip');
    let notificationsLoaded = false;

    // Só adicionar evento se o usuário estiver logado e o tooltip existir
    if (notificationSection && tooltip && usuario && usuario.id) {
        notificationSection.addEventListener('mouseenter', function() {
            if (!notificationsLoaded) {
                carregarUltimasNotificacoes();
                notificationsLoaded = true;
            }
        });
    }
});

function carregarUltimasNotificacoes() {
    fetch('/api/notificacoes/ultimas')
        .then(response => response.json())
        .then(data => {
            const tooltip = document.querySelector('#notification-tooltip');
            const loadingText = tooltip.querySelector('.loading-notifications');
            
            if (loadingText) {
                loadingText.remove();
            }

            if (data.notificacoes && data.notificacoes.length > 0) {
                data.notificacoes.forEach(notificacao => {
                    const notificationItem = document.createElement('section');
                    notificationItem.className = 'notificacao-item';
                    
                    notificationItem.innerHTML = `
                        <section class="notificacao-texto">
                            <p>${notificacao.mensagem}</p>
                            <p>${notificacao.data_formatada} às ${notificacao.hora_formatada}</p>
                        </section>
                    `;
                    
                    tooltip.insertBefore(notificationItem, tooltip.querySelector('.ver-todas'));
                });
            } else {
                const noNotifications = document.createElement('p');
                noNotifications.textContent = 'Nenhuma notificação recente';
                noNotifications.className = 'no-notifications';
                tooltip.insertBefore(noNotifications, tooltip.querySelector('.ver-todas'));
            }
        })
        .catch(error => {
            console.error('Erro ao carregar notificações:', error);
            const tooltip = document.querySelector('#notification-tooltip');
            const loadingText = tooltip.querySelector('.loading-notifications');
            
            if (loadingText) {
                loadingText.textContent = 'Erro ao carregar notificações';
            }
        });
}