function aplicarFiltros() {
    // Obter categorias selecionadas
    const categoriasSelecionadas = [];
    document.querySelectorAll('#category-filters input[type="checkbox"]:checked').forEach(checkbox => {
        categoriasSelecionadas.push(checkbox.value);
    });
    
    // Obter ordenação selecionada
    const ordenacaoSelecionada = document.querySelector('#sort-filters input[type="radio"]:checked');
    const ordenacao = ordenacaoSelecionada ? ordenacaoSelecionada.value : 'relevancia';
    
    // Construir URL
    let url = '/produtos?';
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('search');
    
    if (searchQuery) {
        url += `search=${encodeURIComponent(searchQuery)}&`;
    }
    
    if (categoriasSelecionadas.length > 0) {
        url += `categoria=${encodeURIComponent(categoriasSelecionadas.join(','))}&`;
    }
    
    url += `sort=${ordenacao}`;
    
    // Redirecionar
    window.location.href = url;
}

// Adicionar event listeners quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', function() {
    // Botão aplicar
    const applyButton = document.querySelector('.apply-button');
    if (applyButton) {
        applyButton.addEventListener('click', aplicarFiltros);
    }
    
    // Auto-submit para ordenação
    const sortRadios = document.querySelectorAll('#sort-filters input[type="radio"]');
    sortRadios.forEach(radio => {
        radio.addEventListener('change', aplicarFiltros);
    });
    
    // Preencher checkboxes baseado na URL
    const urlParams = new URLSearchParams(window.location.search);
    const categoriaParam = urlParams.get('categoria');
    
    if (categoriaParam) {
        const categorias = categoriaParam.split(',');
        document.querySelectorAll('#category-filters input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = categorias.includes(checkbox.value);
        });
    }
    
    // Preencher radio buttons baseado na URL
    const sortParam = urlParams.get('sort') || 'relevancia';
    document.querySelectorAll('#sort-filters input[type="radio"]').forEach(radio => {
        radio.checked = (radio.value === sortParam);
    });
});