// Pesquisa de eventos em tempo real
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    const searchForm = document.querySelector('.search-form');
    
    if (!searchInput || !searchForm) return;
    
    let timeoutId;
    
    // Pesquisa automática após parar de digitar
    searchInput.addEventListener('input', function() {
        clearTimeout(timeoutId);
        
        timeoutId = setTimeout(() => {
            const searchTerm = this.value.trim();
            
            // Se o campo estiver vazio, não faz pesquisa automática
            if (searchTerm.length === 0) {
                return;
            }
            
            // Se tiver pelo menos 2 caracteres, faz a pesquisa
            if (searchTerm.length >= 2) {
                searchForm.submit();
            }
        }, 800); // Aguarda 800ms após parar de digitar
    });
    
    // Pesquisa ao pressionar Enter
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            clearTimeout(timeoutId);
            searchForm.submit();
        }
    });
    
    // Limpar pesquisa com Escape
    searchInput.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            this.value = '';
            // Redireciona para a página sem pesquisa
            window.location.href = '/eventos';
        }
    });
    
    // Adicionar dicas de pesquisa
    const suggestions = [
        'feira',
        'workshop',
        'palestra',
        'curso',
        'gratis',
        'gratuito',
        'São Paulo',
        'Rio de Janeiro',
        'agricultura',
        'orgânico'
    ];
    
    // Mostrar sugestões quando o campo recebe foco
    searchInput.addEventListener('focus', function() {
        if (this.value.trim() === '') {
            showSuggestions(['gratis', 'workshop', 'feira', 'curso']);
        }
    });
    
    // Esconder sugestões quando perde o foco
    searchInput.addEventListener('blur', function() {
        setTimeout(() => {
            hideSuggestions();
        }, 200);
    });
    
    function showSuggestions(items) {
        const suggestionsList = document.getElementById('suggestions');
        if (!suggestionsList) return;
        
        suggestionsList.innerHTML = '';
        
        items.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            li.addEventListener('click', function() {
                searchInput.value = item;
                searchForm.submit();
            });
            suggestionsList.appendChild(li);
        });
        
        suggestionsList.style.display = 'block';
    }
    
    function hideSuggestions() {
        const suggestionsList = document.getElementById('suggestions');
        if (suggestionsList) {
            suggestionsList.style.display = 'none';
        }
    }
});