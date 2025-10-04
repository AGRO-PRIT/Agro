(function() {
    // Função de validação dos dados pessoais
    function validarDadosPessoais(isMobile = false) {
        const container = isMobile ? '.bodydoPerfilMobile' : '.bodydoPerfil';
        const nome = document.querySelector(`${container} input[name="nome_completo"]`).value;
        const dataNascimento = document.querySelector(`${container} input[name="data_nascimento"]`).value;
        const cnpj = document.querySelector(`${container} input[name="cnpj"]`).value.trim();
        const email = document.querySelector(`${container} input[name="email"]`).value.trim();
        const senha = document.querySelector(`${container} input[name="senha"]`).value;
        const confirmSenha = document.querySelector(`${container} input[name="confirm-senha"]`).value;

        // Validação básica
        if (!nome || nome.length < 5 || nome.length > 100) {
            notify('Erro', 'Nome completo deve ter entre 5 e 100 caracteres.', 'error');
            return false;
        }

        if (!dataNascimento) {
            notify('Erro', 'Data de nascimento é obrigatória.', 'error');
            return false;
        }

        // Verificar se tem pelo menos 18 anos
        const hoje = new Date();
        const nascimento = new Date(dataNascimento);
        const idade = hoje.getFullYear() - nascimento.getFullYear();
        if (idade < 18) {
            notify('Erro', 'Você deve ter pelo menos 18 anos para se cadastrar.', 'error');
            return false;
        }

        if (!cnpj || cnpj.length < 14) {
            notify('Erro', 'CNPJ é obrigatório e deve ter pelo menos 14 caracteres.', 'error');
            return false;
        }

        if (!email || !email.includes('@')) {
            notify('Erro', 'E-mail válido é obrigatório.', 'error');
            return false;
        }

        if (!senha || senha.length < 8) {
            notify('Erro', 'Senha deve ter pelo menos 8 caracteres.', 'error');
            return false;
        }

        if (senha !== confirmSenha) {
            notify('Erro', 'As senhas não coincidem.', 'error');
            return false;
        }

        return true;
    }

    // Função para aplicar máscara no CEP
    function aplicarMascaraCEP(input) {
        let valor = input.value.replace(/\D/g, '');
        if (valor.length > 5) {
            valor = valor.substring(0, 5) + '-' + valor.substring(5, 8);
        }
        input.value = valor;
    }

    // Função ViaCEP
    async function buscarEnderecoPorCEP(cep, isMobile = false) {
        const cepLimpo = cep.replace(/\D/g, '');
        if (cepLimpo.length !== 8) return;

        try {
            const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
            const data = await response.json();

            if (data.erro) {
                notify('Erro', 'CEP não encontrado.', 'error');
                return;
            }

            const prefix = isMobile ? '-mobile' : '';
            const enderecoCompleto = `${data.logradouro || ''}, ${data.bairro || ''}, ${data.localidade || ''} - ${data.uf || ''}`;
            document.getElementById('endereco-completo' + prefix).textContent = enderecoCompleto;
        } catch (error) {
            console.error('Erro ao buscar CEP:', error);
            notify('Erro', 'Erro ao buscar endereço. Tente novamente.', 'error');
        }
    }

    // ===== Desktop =====
    const grupoDadosDesktop = document.getElementById('grupo-dados');
    const grupoEnderecoDesktop = document.getElementById('grupo-endereco');
    const btnProximoDesktop = document.getElementById('btn-proximo');
    const btnProximoAltDesktop = document.getElementById('btn-proximo-alt');
    const btnVoltarDesktop = document.getElementById('btn-voltar');
    const cepDesktop = document.getElementById('cep');

    if(btnProximoDesktop && btnVoltarDesktop && grupoDadosDesktop && grupoEnderecoDesktop) {
        const avancarParaEndereco = (e) => {
            e.preventDefault();
            if (validarDadosPessoais()) {
                grupoDadosDesktop.style.display = 'none';
                grupoEnderecoDesktop.style.display = 'block';
            }
        };

        btnProximoDesktop.addEventListener('click', avancarParaEndereco);
        if (btnProximoAltDesktop) {
            btnProximoAltDesktop.addEventListener('click', avancarParaEndereco);
        }

        btnVoltarDesktop.addEventListener('click', () => {
            grupoEnderecoDesktop.style.display = 'none';
            grupoDadosDesktop.style.display = 'block';
        });
    }

    // Evento ViaCEP Desktop
    if (cepDesktop) {
        cepDesktop.addEventListener('input', () => aplicarMascaraCEP(cepDesktop));
        cepDesktop.addEventListener('blur', () => {
            buscarEnderecoPorCEP(cepDesktop.value, false);
        });
    }

    // ===== Mobile =====
    const grupoDadosMobile = document.getElementById('grupo-dados-mobile');
    const grupoEnderecoMobile = document.getElementById('grupo-endereco-mobile');
    const btnProximoMobile = document.getElementById('btn-proximo-mobile');
    const btnProximoAltMobile = document.getElementById('btn-proximo-alt-mobile');

    // Fix button class for mobile "Próximo" button to be "entrar" as before
    // Removed to avoid layout issues
    if (btnProximoAltMobile) {
        btnProximoAltMobile.classList.remove('seta-proxima');
        btnProximoAltMobile.classList.add('entrar');
    }
    const btnVoltarMobile = document.getElementById('btn-voltar-mobile');
    const cepMobile = document.getElementById('cep-mobile');

    if(btnProximoMobile && btnVoltarMobile && grupoDadosMobile && grupoEnderecoMobile) {
        const avancarParaEnderecoMobile = (e) => {
            e.preventDefault();
            if (validarDadosPessoais(true)) {
                grupoDadosMobile.style.display = 'none';
                grupoEnderecoMobile.style.display = 'block';
                grupoEnderecoMobile.scrollIntoView({ behavior: 'smooth' });
            }
        };

        btnProximoMobile.addEventListener('click', avancarParaEnderecoMobile);
        if (btnProximoAltMobile) {
            btnProximoAltMobile.addEventListener('click', avancarParaEnderecoMobile);
        }

        btnVoltarMobile.addEventListener('click', () => {
            grupoEnderecoMobile.style.display = 'none';
            grupoDadosMobile.style.display = 'block';
            grupoDadosMobile.scrollIntoView({ behavior: 'smooth' });
        });
    }

    // Evento ViaCEP Mobile
    if (cepMobile) {
        cepMobile.addEventListener('blur', () => {
            buscarEnderecoPorCEP(cepMobile.value, true);
        });
    }
})();
