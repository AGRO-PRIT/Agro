function selecionarPlano(sectionId, button) {
    // Remove a seleção de todas as seções
    const allSections = document.querySelectorAll('.premiumV-Total');
    allSections.forEach(section => {
        section.classList.remove('selecionado');
        section.classList.add('nao-selecionado');
    });

    // Marca a nova seção como selecionada
    const selectedSection = document.getElementById(sectionId);
    if (selectedSection) {
        selectedSection.classList.remove('nao-selecionado');
        selectedSection.classList.add('selecionado');
    }

    // Muda o botão para "PLANO ATIVO"
    if (button) {
        button.classList.remove('button-premium');
        button.classList.add('button-premium1');
        button.textContent = 'PLANO ATIVO';
    }
}

// Função para mostrar plano ativo
function mostrarPlanoAtivo(tipoPlano) {
    let sectionId;
    
    switch(tipoPlano) {
        case 'Essencial':
            sectionId = 'section-basic';
            break;
        case 'Equilíbrio':
            sectionId = 'section-premium';
            break;
        case 'Vitalidade':
            sectionId = 'section-agroplus';
            break;
        default:
            return;
    }
    
    const section = document.getElementById(sectionId);
    if (section) {
        const button = section.querySelector('button');
        if (button) {
            selecionarPlano(sectionId, button);
        }
    }
}

