const input = document.getElementById('searchInput');
const suggestionsList = document.getElementById('suggestions');
const form = input.closest('form'); // pega o form

// Dados de sugestão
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
            input.blur(); // remove foco e fundo azul
            form.submit(); // envia o formulário ao clicar na sugestão
        });
        suggestionsList.appendChild(li);
    });
});

// Detecta Enter no input
input.addEventListener('keydown', function(event) {
    if (event.key === 'Enter') {
        event.preventDefault(); // previne comportamento padrão
        form.submit(); // envia o formulário
    }
});

// Fecha a lista se clicar fora
document.addEventListener('click', (e) => {
    if (!input.contains(e.target)) {
        suggestionsList.innerHTML = '';
    }
});
