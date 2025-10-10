// Variável global para armazenar o endereço selecionado
let enderecoSelecionadoId = '<%= enderecoSelecionado || "" %>';

document.addEventListener('DOMContentLoaded', function() {
    // ===========================
    // 🔹 SELECIONAR ENDEREÇO
    // ===========================
    document.querySelectorAll('.selecaoEnderess').forEach(btn => {
        btn.addEventListener('click', function() {
            const enderecoId = this.getAttribute('data-endereco-id');
            
            // Remove seleções anteriores
            document.querySelectorAll('.InteriorEnderecos').forEach(el => {
                el.classList.remove('endereco-selecionado');
            });

            document.querySelectorAll('.selecaoEnderess').forEach(b => {
                b.textContent = 'SELECIONAR';
                b.classList.remove('selecionado');
            });

            // Marca a nova seleção
            this.closest('.InteriorEnderecos').classList.add('endereco-selecionado');
            this.textContent = 'SELECIONADO ✓';
            this.classList.add('selecionado');

            // Habilita o botão Próximo
            document.getElementById('btnProximo').disabled = false;

            // Atualiza a variável global
            enderecoSelecionadoId = enderecoId;
        });
    });

    // ===========================
    // 🔹 BOTÃO "PRÓXIMO"
    // ===========================
    const btnProximo = document.getElementById('btnProximo');
    if (btnProximo) {
        btnProximo.addEventListener('click', async function() {
            if (!enderecoSelecionadoId) {
                alert('Por favor, selecione um endereço de entrega');
                return;
            }

            try {
                // Mostrar loading
                const originalText = this.innerHTML;
                this.innerHTML = '<span>🔄 Redirecionando para pagamento...</span>';
                this.disabled = true;

                const response = await fetch('/checkout/create-preference', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ enderecoId: enderecoSelecionadoId })
                });

                const data = await response.json();

                if (data.success) {
                    // ✅ Redireciona para o Checkout
                    window.location.href = data.init_point;
                } else {
                    alert('Erro ao processar pagamento: ' + (data.error || 'Erro desconhecido'));
                    this.innerHTML = originalText;
                    this.disabled = false;
                }
            } catch (error) {
                console.error('Erro:', error);
                alert('Erro ao conectar com o servidor');
                this.innerHTML = 'PRÓXIMO';
                this.disabled = false;
            }
        });
    }

    // ===========================
    // 🔹 BOTÃO "ADICIONAR ENDEREÇO"
    // ===========================
    const btnAddEndereco = document.getElementById('adicionarEnderecoCheckout');
    if (btnAddEndereco) {
        btnAddEndereco.addEventListener('click', function() {
            abrirModalCheckout('criar');
        });
    }

    // ===========================
    // 🔹 EDITAR ENDEREÇO
    // ===========================
    document.querySelectorAll('.btn-editar-checkout').forEach(btn => {
        btn.addEventListener('click', function() {
            const enderecoData = JSON.parse(this.getAttribute('data-endereco'));
            abrirModalCheckout('editar', enderecoData);
        });
    });

    // ===========================
    // 🔹 EXCLUIR ENDEREÇO
    // ===========================
    document.querySelectorAll('.btn-excluir-checkout').forEach(btn => {
        btn.addEventListener('click', function() {
            const enderecoId = this.getAttribute('data-endereco-id');
            
            if (confirm('Tem certeza que deseja excluir este endereço?')) {
                fetch(`/enderecos/${enderecoId}/excluir`, { 
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                })
                .then(response => response.json())
                .then(data => {
                    if (data.notification) {
                        notify(
                            data.notification.titulo,
                            data.notification.mensagem,
                            data.notification.tipo
                        );
                    }
                    if (data.success) {
                        setTimeout(() => window.location.reload(), 1500);
                    }
                })
                .catch(error => {
                    console.error('Erro:', error);
                    notify('Erro', 'Erro ao comunicar com o servidor', 'error');
                });
            }
        });
    });

    // ===========================
    // 🔹 CONSULTA CEP
    // ===========================
    const cepInput = document.getElementById('CEPEnderecoCheckout');
    if (cepInput) {
        cepInput.addEventListener('blur', function() {
            const cep = this.value.replace(/\D/g, '');
            const mensagem = document.getElementById('cep-mensagem-checkout');

            if (cep.length !== 8) {
                mensagem.textContent = 'CEP inválido.';
                return;
            }

            fetch(`https://viacep.com.br/ws/${cep}/json/`)
                .then(response => response.json())
                .then(data => {
                    if (!data.erro) {
                        mensagem.textContent = '';
                        document.getElementById('RuaEnderecoCheckout').value = data.logradouro || '';
                        document.getElementById('bairroEnderecoCheckout').value = data.bairro || '';
                        document.getElementById('cidadeEnderecoCheckout').value = data.localidade || '';
                        document.getElementById('estadoEnderecoCheckout').value = data.uf || '';
                    } else {
                        mensagem.textContent = 'CEP não encontrado.';
                    }
                })
                .catch(() => mensagem.textContent = 'Erro ao consultar o CEP.');
        });

        cepInput.addEventListener('input', function() {
            const value = this.value.replace(/\D/g, '');
            if (value.length <= 8) {
                this.value = value.replace(/(\d{5})(\d{3})/, '$1-$2');
            }
        });
    }

    // ===========================
    // 🔹 MÁSCARA DE CELULAR
    // ===========================
    const celularInput = document.getElementById('numeroCelularEnderecoCheckout');
    if (celularInput) {
        celularInput.addEventListener('input', function(event) {
            const value = event.target.value.replace(/\D/g, '');
            event.target.value = value
                .replace(/(\d{2})(\d)/, '($1) $2')
                .replace(/(\d{4,5})(\d{4})$/, '$1-$2');
        });
        celularInput.setAttribute('maxlength', '15');
    }

    // ===========================
    // 🔹 FECHAR MODAL
    // ===========================
    const modalClose = document.querySelector('.modal-content-endereco .close');
    if (modalClose) {
        modalClose.addEventListener('click', fecharModalCheckout);
    }

    // ===========================
    // 🔹 SUBMIT DO FORM DE ENDEREÇO
    // ===========================
    const formEndereco = document.getElementById('novoEnderecoFormCheckout');
    if (formEndereco) {
        formEndereco.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const tipoAcao = document.getElementById('tipoAcaoCheckout').value;
            const enderecoId = document.getElementById('enderecoIdCheckout').value;
            
            const formData = {
                nomeCompletoEndereco: document.getElementById('nomeCompletoEnderecoCheckout').value,
                numeroCelularEndereco: document.getElementById('numeroCelularEnderecoCheckout').value,
                CEPEndereco: document.getElementById('CEPEnderecoCheckout').value,
                numeroEndereco: document.getElementById('numeroEnderecoCheckout').value,
                complementoEndereco: document.getElementById('complementoEnderecoCheckout').value || ''
            };

            let url = '/enderecos';
            if (tipoAcao === 'editar') url = `/enderecos/${enderecoId}/editar`;

            try {
                const response = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });

                const result = await response.json();
                
                if (response.ok) {
                    notify('Sucesso', result.message || 'Endereço salvo com sucesso!', 'success');
                    setTimeout(() => window.location.reload(), 1500);
                } else {
                    notify('Erro', result.message || 'Erro ao salvar endereço', 'error');
                }
            } catch (error) {
                console.error(error);
                notify('Erro', 'Erro ao conectar com o servidor', 'error');
            }
        });
    }
});

// ===========================
// 🔹 FUNÇÕES AUXILIARES
// ===========================
function abrirModalCheckout(acao, enderecoData = null) {
    const modal = document.getElementById('formularioEnderecoCheckout');
    const titulo = document.getElementById('tituloModalCheckout');
    
    if (acao === 'editar' && enderecoData) {
        titulo.textContent = 'Editar Endereço';
        document.getElementById('tipoAcaoCheckout').value = 'editar';
        document.getElementById('enderecoIdCheckout').value = enderecoData.id;
        document.getElementById('nomeCompletoEnderecoCheckout').value = enderecoData.NomeDestinatario || '';
        document.getElementById('numeroCelularEnderecoCheckout').value = enderecoData.CelularDestinatario || '';
        document.getElementById('CEPEnderecoCheckout').value = enderecoData.CEP || '';
        document.getElementById('numeroEnderecoCheckout').value = enderecoData.Numero || '';
        document.getElementById('complementoEnderecoCheckout').value = enderecoData.Complemento || '';
    } else {
        titulo.textContent = 'Adicionar Endereço';
        document.getElementById('tipoAcaoCheckout').value = 'criar';
        document.getElementById('novoEnderecoFormCheckout').reset();
    }
    
    modal.style.display = 'flex';
}

function fecharModalCheckout() {
    document.getElementById('formularioEnderecoCheckout').style.display = 'none';
}
