
document.addEventListener('click', function(event) {
    const isDot = event.target.closest('.menu-dots');
    const isDropdownItem = event.target.closest('.dropdown li');

    // Se clicou no ícone de três pontinhos
    if (isDot) {
        const dropdown = isDot.querySelector('.dropdown');
        // Fecha outros dropdowns abertos
        document.querySelectorAll('.menu-dots .dropdown').forEach(d => {
            if (d !== dropdown) d.style.display = 'none';
        });
        // Alterna visibilidade do menu
        dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
    }
    // Se clicou fora do menu, fecha todos
    else if (!event.target.closest('.menu-dots')) {
        document.querySelectorAll('.menu-dots .dropdown').forEach(d => {
            d.style.display = 'none';
        });
    }

    // Opções do menu
    if (isDropdownItem) {
        if (isDropdownItem.textContent.trim() === 'Apagar') {
            if (confirm('Tem certeza que deseja apagar este comentário?')) {
                const comentarioId = isDropdownItem.closest('.tabelaC2').querySelector('li[onclick*="apagarComentario"]').getAttribute('onclick').match(/\((\d+)\)/)[1];
                fetch(`/avaliacao/apagar/${comentarioId}`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                    }
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        const comentario = isDropdownItem.closest('.tabelaC2');
                        comentario.remove();
                    } else {
                        notify('Erro', 'Erro ao apagar: ' + data.message, 'error', 'right bottom');
                    }
                })
                .catch(error => {
                    console.error('Erro:', error);
                    notify('Erro', 'Erro ao apagar comentário.', 'error', 'right bottom');
                });
            }
        }
    }
});

// Função para denunciar comentário (redireciona para formulário)
function denunciarComentario(comentarioId, produtoId) {
    window.location.href = `/denunciar/comentario/${comentarioId}?produtoId=${produtoId}`;
}
