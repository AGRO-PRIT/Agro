document.addEventListener('DOMContentLoaded', () => {
    console.log('Painel do Administrador carregado com sucesso!');
    
    // Adicionar interatividade aos itens do menu lateral
    const menuItems = document.querySelectorAll('.sidebar li');
    menuItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.backgroundColor = '#45a049';
            this.style.cursor = 'pointer';
        });
        
        item.addEventListener('mouseleave', function() {
            if (!this.classList.contains('active')) {
                this.style.backgroundColor = '';
            }
        });
    });
    
    // Hover effect para o card de denúncias
    const denunciaCard = document.getElementById('denunciaHover');
    const popup = document.getElementById('popupDenuncia');
    
    if (denunciaCard && popup) {
        denunciaCard.addEventListener('mouseenter', function() {
            popup.style.display = 'block';
            popup.style.opacity = '1';
        });
        
        denunciaCard.addEventListener('mouseleave', function() {
            popup.style.display = 'none';
            popup.style.opacity = '0';
        });
    }
    
    // Adicionar efeitos hover aos botões
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.05)';
            this.style.transition = 'transform 0.2s ease';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });
    
    // Funcionalidade da barra de pesquisa
    const searchBtn = document.querySelector('.search-btn');
    const searchInput = document.querySelector('.search-bar input');
    
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', function() {
            const searchTerm = searchInput.value.trim();
            if (searchTerm) {
                // Implementar pesquisa
                console.log('Pesquisando por:', searchTerm);
                alert(`Pesquisando por: ${searchTerm}`);
            }
        });
        
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchBtn.click();
            }
        });
    }
    
    // Atualizar dados em tempo real (simulado)
    setInterval(() => {
        atualizarContadores();
    }, 30000); // Atualiza a cada 30 segundos
});

function atualizarContadores() {
    // Simular pequenas variações nos números
    const elementos = [
        'vendedores-novos',
        'clientes-novos',
        'denuncias-ativas'
    ];
    
    elementos.forEach(id => {
        const elemento = document.getElementById(id);
        if (elemento) {
            const valorAtual = parseInt(elemento.textContent);
            const variacao = Math.floor(Math.random() * 3) - 1; // -1, 0, ou 1
            const novoValor = Math.max(0, valorAtual + variacao);
            elemento.textContent = novoValor;
        }
    });
}

// Função para formatar números
function formatarNumero(numero) {
    return numero.toLocaleString('pt-BR');
}

// Função para animar contadores
function animarContador(elemento, valorFinal, duracao = 1000) {
    const valorInicial = 0;
    const incremento = valorFinal / (duracao / 16);
    let valorAtual = valorInicial;
    
    const timer = setInterval(() => {
        valorAtual += incremento;
        if (valorAtual >= valorFinal) {
            valorAtual = valorFinal;
            clearInterval(timer);
        }
        elemento.textContent = Math.floor(valorAtual);
    }, 16);
}