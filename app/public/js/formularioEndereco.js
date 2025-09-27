


document.addEventListener('DOMContentLoaded', () => {
    const botao = document.getElementById('adicionarEndereco');
    const formulario = document.getElementById('formularioEndereco');
    const novoEnderecoForm = document.getElementById('novoEnderecoForm');
    const closeBtn = document.querySelector('.modal-content-endereco .close');

    closeBtn.addEventListener('click', () => {
        formulario.style.display = 'none';
    });

    botao.addEventListener('click', () => {
        formulario.style.display = 'flex';
    });

    function formatCelular(event) {
        const value = event.target.value.replace(/\D/g, '');
        event.target.value = value.replace(/(\d{2})(\d)/, '($1) $2')
                                .replace(/(\d{4,5})(\d{4})$/, '$1-$2');
    }

    const numeroCelularInput = document.getElementById('numeroCelularEndereco');
    numeroCelularInput.addEventListener('input', formatCelular);
    numeroCelularInput.setAttribute('maxlength', '15');

    // Enviar formulário via AJAX (agora para criar e editar)
    novoEnderecoForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    
    const tipoAcao = document.getElementById('tipoAcao').value;
    const enderecoId = document.getElementById('enderecoId').value;
    
    const formData = {
        nomeCompletoEndereco: document.getElementById('nomeCompletoEndereco').value,
        numeroCelularEndereco: document.getElementById('numeroCelularEndereco').value,
        CEPEndereco: document.getElementById('CEPEndereco').value,
        numeroEndereco: document.getElementById('numeroEndereco').value,
        complementoEndereco: document.getElementById('complementoEndereco').value || ''
    };



    let url = '/enderecos';
    let method = 'POST';

    if (tipoAcao === 'editar' && enderecoId) {
        url = `/enderecos/${enderecoId}/editar`;
        method = 'POST';
        formData.enderecoId = enderecoId;
    }

    

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });

       
        
        if (response.ok) {
            
            window.location.reload();
        } else {
            const errorData = await response.json();

            notify("Erro", errorData.message || 'Erro ao processar endereço', "error", "right bottom");
        }
    } catch (error) {

        notify("Erro", 'Erro ao conectar com o servidor', "error", "right bottom");
    }
});

    // Consulta CEP
    document.getElementById('CEPEndereco').addEventListener('blur', function() {
        const cep = this.value.replace(/\D/g, '');
        const mensagem = document.getElementById('cep-mensagem');

        if (cep.length !== 8) {
            mensagem.textContent = 'CEP inválido.';
            return;
        }

        fetch(`https://viacep.com.br/ws/${cep}/json/`)
            .then(response => response.json())
            .then(data => {
                if (!data.erro) {
                    mensagem.textContent = '';
                    document.getElementById('RuaEndereco').value = data.logradouro || '';
                    document.getElementById('bairroEndereco').value = data.bairro || '';
                    document.getElementById('cidadeEndereco').value = data.localidade || '';
                    document.getElementById('estadoEndereco').value = data.uf || '';
                } else {
                    mensagem.textContent = 'CEP não encontrado.';
                }
            })
            .catch((error) => {
                console.error(error);
                mensagem.textContent = 'Erro ao consultar o CEP.';
            });
    });

    function formatarCEP(input) {
        const value = input.value.replace(/\D/g, '');
        if (value.length <= 8) {
            input.value = value.replace(/(\d{5})(\d{3})/, '$1-$2');
        }
    }

    document.getElementById('CEPEndereco').addEventListener('input', function() {
        formatarCEP(this);
    });
});


