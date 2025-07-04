// document.addEventListener('DOMContentLoaded', () => {
//     const botao = document.getElementById('adicionarEndereco');
//     const formulario = document.getElementById('formularioEndereco');
//     const novoEnderecoForm = document.getElementById('novoEnderecoForm');
//     const closeBtn = document.querySelector('.modal-content-endereco .close');

//     closeBtn.addEventListener('click', () => {
//         formulario.style.display = 'none';
//     });

//     botao.addEventListener('click', () => {
//         formulario.style.display = 'flex';
//     });

//     // Função para formatar o celular
//     function formatCelular(event) {
//         const value = event.target.value.replace(/\D/g, '');
//         event.target.value = value.replace(/(\d{2})(\d)/, '($1) $2')
//                                   .replace(/(\d{4,5})(\d{4})$/, '$1-$2');
//     }

//     const numeroCelularInput = document.getElementById('numeroCelularEndereco');
//     numeroCelularInput.addEventListener('input', formatCelular);

//     // Limitar o número de caracteres no campo de celular
//     numeroCelularInput.setAttribute('maxlength', '15');

//     novoEnderecoForm.addEventListener('submit', (event) => {
//         event.preventDefault();
        
//         const nomeCompletoEndereco = document.getElementById('nomeCompletoEndereco').value;
//         const numeroCelularEndereco = document.getElementById('numeroCelularEndereco').value;
//         const RuaEndereco = document.getElementById('RuaEndereco').value;
//         const bairroEndereco = document.getElementById('bairroEndereco').value;
//         const cidadeEndereco = document.getElementById('cidadeEndereco').value;
//         const estadoEndereco = document.getElementById('estadoEndereco').value;
//         const numeroEndereco = document.getElementById('numeroEndereco').value;

//         // Validação do número de celular
//         if (numeroCelularEndereco.length !== 15) {
//             alert('Número de celular inválido. Use o formato (XX) XXXXX-XXXX.');
//             return;
//         }

//         const novoEndereco = document.createElement('section');
//         novoEndereco.classList.add('EnderecosAdd');
//         novoEndereco.innerHTML = `
//         <section class="container-enderecos" >
//             <section class="interiorEnderecos">
//                 <h2><strong>${nomeCompletoEndereco}</strong> | ${numeroCelularEndereco}</h2>
//                 <h2>${RuaEndereco}, ${numeroEndereco} - ${bairroEndereco}</h2>
//                 <h2>${cidadeEndereco}, ${estadoEndereco}</h2>
//             </section>
//             <button class="padron">PADRÃO</button>
//             <article class="edition">
//                 <p>Editar | Excluir</p>
//                 <button class="btn-padron">Remover como padrão</button>
//             </article>
//             </section>
//             </section>
//         `;

//         document.getElementById('listaEnderecos').appendChild(novoEndereco);

//         // Limpar o formulário
//         novoEnderecoForm.reset();
//         formulario.style.display = 'none';
//     });

//     document.getElementById('CEPEndereco').addEventListener('blur', function() {
//         const cep = this.value.replace(/\D/g, '');
//         const mensagem = document.getElementById('cep-mensagem');

//         if (cep.length !== 8) {
//             mensagem.textContent = 'CEP inválido.';
//             return;
//         }

//         fetch(`https://viacep.com.br/ws/${cep}/json/`)
//             .then(response => response.json())
//             .then(data => {
//                 if (!data.erro) {
//                     mensagem.textContent = '';
//                     document.getElementById('RuaEndereco').value = data.logradouro;
//                     document.getElementById('bairroEndereco').value = data.bairro;
//                     document.getElementById('cidadeEndereco').value = data.localidade;
//                     document.getElementById('estadoEndereco').value = data.uf;
//                 } else {
//                     mensagem.textContent = 'CEP não encontrado.';
//                 }
//             })
//             .catch((error) => {
//                 console.error(error);
//                 mensagem.textContent = 'Erro ao consultar o CEP.';
//             });
//     });

//     function formatarCEP(input) {
//         const value = input.value.replace(/\D/g, '');
//         if (value.length <= 8) {
//             input.value = value.replace(/(\d{5})(\d{3})/, '$1-$2');
        

//         }
//     }

//     document.getElementById('CEPEndereco').addEventListener('input', function() {
//         formatarCEP(this);
//     });
// });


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

    // Enviar formulário via AJAX
    novoEnderecoForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        const formData = {
            nomeCompletoEndereco: document.getElementById('nomeCompletoEndereco').value,
            numeroCelularEndereco: document.getElementById('numeroCelularEndereco').value,
            CEPEndereco: document.getElementById('CEPEndereco').value,
            numeroEndereco: document.getElementById('numeroEndereco').value,
            complementoEndereco: document.getElementById('complementoEndereco')?.value || ''
        };

        try {
            const response = await fetch('/enderecos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                window.location.reload();
            } else {
                const errorData = await response.json();
                alert(errorData.message || 'Erro ao cadastrar endereço');
            }
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro ao conectar com o servidor');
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
                    // Preenche automaticamente os campos (mas não envia para o banco)
                    document.getElementById('RuaEndereco').value = data.logradouro;
                    document.getElementById('bairroEndereco').value = data.bairro;
                    document.getElementById('cidadeEndereco').value = data.localidade;
                    document.getElementById('complementoEndereco').value = data.complemento;
                    document.getElementById('estadoEndereco').value = data.uf;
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


// document.addEventListener('DOMContentLoaded', () => {
//     const botao = document.getElementById('adicionarEndereco');
//     const formulario = document.getElementById('formularioEndereco');
//     const novoEnderecoForm = document.getElementById('novoEnderecoForm');
//     const closeBtn = document.querySelector('.modal-content-endereco .close');

//     closeBtn.addEventListener('click', () => {
//         formulario.style.display = 'none';
//     });

//     botao.addEventListener('click', () => {
//         formulario.style.display = 'flex';
//     });

//     // Função para formatar o celular
//     function formatCelular(event) {
//         const value = event.target.value.replace(/\D/g, '');
//         event.target.value = value.replace(/(\d{2})(\d)/, '($1) $2')
//                                   .replace(/(\d{4,5})(\d{4})$/, '$1-$2');
//     }

//     const numeroCelularInput = document.getElementById('numeroCelularEndereco');
//     numeroCelularInput.addEventListener('input', formatCelular);
//     numeroCelularInput.setAttribute('maxlength', '15');

//     // Enviar formulário via AJAX
//     novoEnderecoForm.addEventListener('submit', async (event) => {
//         event.preventDefault();
        
//         const formData = {
//             nomeCompletoEndereco: document.getElementById('nomeCompletoEndereco').value,
//             numeroCelularEndereco: document.getElementById('numeroCelularEndereco').value,
//             CEPEndereco: document.getElementById('CEPEndereco').value,
//             RuaEndereco: document.getElementById('RuaEndereco').value,
//             bairroEndereco: document.getElementById('bairroEndereco').value,
//             cidadeEndereco: document.getElementById('cidadeEndereco').value,
//             estadoEndereco: document.getElementById('estadoEndereco').value,
//             numeroEndereco: document.getElementById('numeroEndereco').value
//         };

//         try {
//             const response = await fetch('/enderecos/adicionar', {
//                 method: 'POST',
//                 headers: {
//                     'Content-Type': 'application/json',
//                 },
//                 body: JSON.stringify(formData)
//             });

//             if (response.ok) {
//                 window.location.reload(); // Recarrega a página para mostrar o novo endereço
//             } else {
//                 const errorData = await response.json();
//                 alert(errorData.message || 'Erro ao cadastrar endereço');
//             }
//         } catch (error) {
//             console.error('Erro:', error);
//             alert('Erro ao conectar com o servidor');
//         }
//     });

//     // Consulta CEP
//     document.getElementById('CEPEndereco').addEventListener('blur', function() {
//         const cep = this.value.replace(/\D/g, '');
//         const mensagem = document.getElementById('cep-mensagem');

//         if (cep.length !== 8) {
//             mensagem.textContent = 'CEP inválido.';
//             return;
//         }

//         fetch(`https://viacep.com.br/ws/${cep}/json/`)
//             .then(response => response.json())
//             .then(data => {
//                 if (!data.erro) {
//                     mensagem.textContent = '';
//                     document.getElementById('RuaEndereco').value = data.logradouro;
//                     document.getElementById('bairroEndereco').value = data.bairro;
//                     document.getElementById('cidadeEndereco').value = data.localidade;
//                     document.getElementById('estadoEndereco').value = data.uf;
//                 } else {
//                     mensagem.textContent = 'CEP não encontrado.';
//                 }
//             })
//             .catch((error) => {
//                 console.error(error);
//                 mensagem.textContent = 'Erro ao consultar o CEP.';
//             });
//     });

//     function formatarCEP(input) {
//         const value = input.value.replace(/\D/g, '');
//         if (value.length <= 8) {
//             input.value = value.replace(/(\d{5})(\d{3})/, '$1-$2');
//         }
//     }

//     document.getElementById('CEPEndereco').addEventListener('input', function() {
//         formatarCEP(this);
//     });
// });

