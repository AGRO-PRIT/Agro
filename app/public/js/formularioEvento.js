const closeBtnEditar = document.querySelector('#formulario-evento .close');
const formularioEditar = document.getElementById('formulario-evento');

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

    const formData = new FormData();
    formData.append('NomeEvento', document.getElementById('nomeEvento').value);
    formData.append('ValorEvento', document.getElementById('valorEvento').value);
    formData.append('localEvento', document.getElementById('localEvento').value);
    formData.append('LinkEvento', document.getElementById('linkEvento').value);
    formData.append('dataEvento', document.getElementById('dataEvento').value);
    formData.append('horaEvento', document.getElementById('horaEvento').value);
    formData.append('DescricaoEvento', document.getElementById('descEvento').value);
    formData.append('duracao', document.getElementById('planoPublicidade').value);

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
            alert('Evento criado com sucesso! Aguardando aprovação do administrador.');
            // Fechar modal e limpar formulário
            formularioEditar.style.display = 'none';
            document.getElementById('novoEventoForm').reset();
            document.getElementById('imagePreview').src = 'imagens/imagemNaoLoad.png';
        } else {
            alert('Erro ao criar evento: ' + result.message);
        }
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao enviar formulário. Tente novamente.');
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
