const closeBtnEditar = document.querySelector('#formulario-evento .close');
const formularioEditar = document.getElementById('formulario-evento');
const valorEventoInput = document.getElementById('valorEvento');

// Máscara para o campo de valor do evento
valorEventoInput.addEventListener("input", function (e) {
    // Remove tudo que não for número
    let valor = e.target.value.replace(/\D/g, "");

    // Remove zeros à esquerda
    valor = valor.replace(/^0+/, '');

    // Garante pelo menos 3 dígitos (caso o valor seja pequeno)
    if (valor.length < 3) {
        valor = valor.padStart(3, '0');
    }

    const inteiro = valor.slice(0, -2);
    const centavos = valor.slice(-2);

    const inteiroComPonto = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    e.target.value = `R$ ${inteiroComPonto},${centavos}`;

    // Salva para envio posterior
    valorEventoInput.dataset.valorNumerico = valor;
});

function abrirFormulario() {
  const form = document.getElementById("formulario-evento");
  form.style.display = form.style.display === "block" ? "none" : "flex";
}

// Fechar o modal
closeBtnEditar.addEventListener('click', () => {
    formularioEditar.style.display = 'none';
});

// Manipular envio do formulário
document.getElementById('novoEventoForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const valorNumerico = (
        parseInt(valorEventoInput.dataset.valorNumerico || '0') / 100
    ).toFixed(2);

    const formData = new FormData();
    formData.append('NomeEvento', document.getElementById('nomeEvento').value);
    formData.append('ValorEvento', valorNumerico);
    formData.append('localEvento', document.getElementById('localEvento').value);
    formData.append('LinkEvento', document.getElementById('linkEvento').value);
    formData.append('dataEvento', document.getElementById('dataEvento').value);
    formData.append('horaEvento', document.getElementById('horaEvento').value);
    formData.append('DescricaoEvento', document.getElementById('descEvento').value);

    // Adicionar imagem se selecionada
    const imageInput = document.getElementById('imageProdutoInput');
    if (imageInput.files[0]) {
        formData.append('ImgEvento', imageInput.files[0]);
    }

    try {
        const response = await fetch('/eventos', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (result.success) {
            notify('Sucesso', 'Evento criado com sucesso! Aguardando aprovação do administrador.', 'success', 'right bottom');
            // Fechar modal e limpar formulário
            formularioEditar.style.display = 'none';
            document.getElementById('novoEventoForm').reset();
            document.getElementById('imagePreview').src = 'imagens/imagemNaoLoad.png';
        } else {
            notify('Erro', 'Erro ao criar evento: ' + result.message, 'error', 'right bottom');
        }
    } catch (error) {
        console.error('Erro:', error);
        notify('Erro', 'Erro ao enviar formulário. Tente novamente.', 'error', 'right bottom');
    }
});

// Preview da imagem
document.getElementById('imageProdutoInput').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('imagePreview').src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
});
