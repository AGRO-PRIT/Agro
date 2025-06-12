document.addEventListener('DOMContentLoaded', function() {
        // Formatação automática dos campos
        const cpfInput = document.getElementById('cpf');
        const celularInput = document.getElementById('celular');
        
        if (cpfInput) {
            cpfInput.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length > 11) value = value.substring(0, 11);
                
                value = value.replace(/(\d{3})(\d)/, '$1.$2')
                             .replace(/(\d{3})(\d)/, '$1.$2')
                             .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
                
                e.target.value = value;
            });
        }
        
        if (celularInput) {
            celularInput.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length > 11) value = value.substring(0, 11);
                
                value = value.replace(/(\d{2})(\d)/, '($1) $2')
                              .replace(/(\d{5})(\d)/, '$1-$2');
                
                e.target.value = value;
            });
        }
        
        // Validação antes de enviar o formulário
        const form = document.getElementById('form-configuracoes');
        if (form) {
            form.addEventListener('submit', function(e) {
                let isValid = true;
                
                // Validação do nome
                const nomeInput = form.querySelector('input[name="nome_completo"]');
                if (nomeInput && nomeInput.value.trim().split(' ').length < 2) {
                    isValid = false;
                    const errorElement = form.querySelector('.error-message[name="nome-error"]');
                    if (errorElement) {
                        errorElement.textContent = 'Por favor, insira seu nome completo (nome e sobrenome).';
                        errorElement.style.display = 'block';
                    }
                }
                
                // Validação do CPF
                const cpfInput = form.querySelector('input[name="cpf"]');
                if (cpfInput && cpfInput.value.replace(/\D/g, '').length !== 11) {
                    isValid = false;
                    const errorElement = form.querySelector('.error-message[name="cpf-error"]');
                    if (errorElement) {
                        errorElement.textContent = 'CPF inválido. Deve conter 11 dígitos.';
                        errorElement.style.display = 'block';
                    }
                }
                
                // Validação do email
                const emailInput = form.querySelector('input[name="email"]');
                if (emailInput && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value)) {
                    isValid = false;
                    const errorElement = form.querySelector('.error-message[name="email-error"]');
                    if (errorElement) {
                        errorElement.textContent = 'Email inválido.';
                        errorElement.style.display = 'block';
                    }
                }
                
                // Validação da senha (se for preenchida)
                const senhaInput = form.querySelector('input[name="senha"]');
                if (senhaInput && senhaInput.value !== '' && senhaInput.value.length < 6) {
                    isValid = false;
                    const errorElement = form.querySelector('.error-message[name="senha-error"]');
                    if (errorElement) {
                        errorElement.textContent = 'A senha deve ter pelo menos 6 caracteres.';
                        errorElement.style.display = 'block';
                    }
                }
                
                if (!isValid) {
                    e.preventDefault();
                }
            });
        }
    });