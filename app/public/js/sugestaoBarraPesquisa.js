const input = document.getElementById('searchInput');
const suggestionsList = document.getElementById('suggestions');

// Exemplo de dados de sugestão
const suggestions = [
    "abacate",
    "amanda fazendas",
    "amora",
    "adm bobao",
    "abacaxi",
    "abóbora"
];

input.addEventListener('input', () => {
    const query = input.value.toLowerCase();
    suggestionsList.innerHTML = '';

    if(query === '') return;

    const filtered = suggestions.filter(item => item.toLowerCase().includes(query));

    filtered.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        li.addEventListener('click', () => {
            input.value = item;
            suggestionsList.innerHTML = '';
            input.blur(); // remove foco e o fundo azul
        });
        suggestionsList.appendChild(li);
    });
});

// Fecha a lista se clicar fora
document.addEventListener('click', (e) => {
    if (!input.contains(e.target)) {
        suggestionsList.innerHTML = '';
    }
});
