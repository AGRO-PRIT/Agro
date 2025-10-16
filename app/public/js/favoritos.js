// Função para favoritar/desfavoritar evento
async function toggleSaveEvent(heartElement) {
    const eventBox = heartElement.closest('.event-box, .event-box1');
    const eventoId = eventBox.dataset.eventoId;
    
    if (!eventoId) {
        console.error('ID do evento não encontrado');
        return;
    }

    try {
        const response = await fetch(`/evento/${eventoId}/favorito`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();
        
        if (data.success) {
            heartElement.classList.toggle('saved', data.favorito);
        } else {
            console.error('Erro ao favoritar:', data.message);
            if (response.status === 401) {
                notify('Aviso', 'Faça login para favoritar eventos', 'warning', 'right bottom');
            }
        }
    } catch (error) {
        console.error('Erro na requisição:', error);
    }
}

// Função para carregar status dos favoritos na página
async function carregarStatusFavoritos() {
    const eventBoxes = document.querySelectorAll('.event-box, .event-box1');
    const eventosIds = Array.from(eventBoxes)
        .map(box => box.dataset.eventoId)
        .filter(id => id);

    if (eventosIds.length === 0) return;

    try {
        const response = await fetch('/api/favoritos/verificar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ eventosIds })
        });

        const data = await response.json();
        
        if (data.success) {
            eventBoxes.forEach(box => {
                const eventoId = box.dataset.eventoId;
                const heartElement = box.querySelector('.heart');
                if (heartElement && data.favoritos[eventoId]) {
                    heartElement.classList.add('saved');
                }
            });
        }
    } catch (error) {
        console.error('Erro ao carregar status dos favoritos:', error);
    }
}

// Carregar status dos favoritos quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    carregarStatusFavoritos();
});