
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
        if (isDropdownItem.textContent === 'Apagar') {
            const comentario = isDropdownItem.closest('.tabelaC2');
            comentario.remove();
        } else if (isDropdownItem.textContent === 'Denunciar') {
            alert("Comentário denunciado!");
        }
    }
});
