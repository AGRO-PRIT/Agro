const closeBtnEditar = document.querySelector('#formulario-evento .close');
const formularioEditar = document.getElementById('formulario-evento');
const valorEventoInput = document.getElementById('valorEvento');
const imageInput = document.getElementById('imageProdutoInput');
const selectImgBtn = document.querySelector('.SelectImg');
const diasAnuncioInput = document.getElementById('diasAnuncio');
const valorTotalDiv = document.getElementById('valorTotal');

let croppedImageBlob = null;

// Atualizar valor total quando dias de anúncio mudar
diasAnuncioInput.addEventListener('input', function() {
    const dias = parseInt(this.value) || 1;
    const valorTotal = dias * 10;
    valorTotalDiv.textContent = `Total: R$ ${valorTotal.toFixed(2).replace('.', ',')}`;
});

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
  // Verificar se o usuário está logado e é um vendedor
  if (!usuario || !usuario.id || !usuario.isVendedor) {
    notify('Aviso', 'Faça o login com a conta de vendedor para anunciar evento.', 'warning', 'right bottom');
    return;
  }
  
  const form = document.getElementById("formulario-evento");
  form.style.display = form.style.display === "block" ? "none" : "flex";
}

// Fechar o modal
closeBtnEditar.addEventListener('click', () => {
    formularioEditar.style.display = 'none';
    // Destrói o cropper e reseta a visualização
    CropperUtils.destroyCropper();
    CropperUtils.hideCropperContainer('cropperContainer');
    CropperUtils.showImagePreview('imagePreviewContainer');
    document.getElementById('imagePreview').src = 'imagens/imagemNaoLoad.png';
    // Reseta o texto do botão para "Selecionar Imagem"
    if (selectImgBtn) {
        selectImgBtn.textContent = 'Selecionar Imagem';
    }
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
    formData.append('diasAnuncio', document.getElementById('diasAnuncio').value);

    // Get cropped image if cropper is active
    if (CropperUtils.cropper) {
        // Use custom crop size for eventos: 350x300
        croppedImageBlob = await CropperUtils.getCroppedBlob(CropperUtils.cropper, 350, 300);
    }

    // Adicionar imagem se selecionada
    if (croppedImageBlob) {
        formData.append('ImgEvento', croppedImageBlob, 'cropped-image.jpg');
    } else if (imageInput.files[0]) {
        formData.append('ImgEvento', imageInput.files[0]);
    }

    try {
        const response = await fetch('/eventos', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            console.error('Resposta não é JSON:', text);
            throw new Error('Verifique se você está logado como vendedor.');
        }

        const result = await response.json();

        if (result.success) {
            notify('Sucesso', 'Evento criado com sucesso! Aguardando aprovação do administrador.', 'success', 'right bottom');
            // Fechar modal e limpar formulário
            formularioEditar.style.display = 'none';
            document.getElementById('novoEventoForm').reset();
            document.getElementById('imagePreview').src = 'imagens/imagemNaoLoad.png';
            // Resetar valor total
            valorTotalDiv.textContent = 'Total: R$ 10,00';
            // Reseta o texto do botão para "Selecionar Imagem"
            if (selectImgBtn) {
                selectImgBtn.textContent = 'Selecionar Imagem';
            }
        } else {
            notify('Erro', 'Erro ao criar evento: ' + result.message, 'error', 'right bottom');
        }
    } catch (error) {
        console.error('Erro:', error);
        notify('Erro', 'Erro ao enviar formulário. Tente novamente.', 'error', 'right bottom');
    }
});

// Configuração do preview da imagem com cropper
imageInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const cropperImage = document.getElementById('cropperImage');
            cropperImage.src = event.target.result;
            CropperUtils.showCropperContainer('cropperContainer');
            CropperUtils.hideImagePreview('imagePreviewContainer');
            // Initialize cropper with custom size for events: 350x300
            CropperUtils.initCropper(cropperImage, {
                aspectRatio: 350 / 300, // 1.1667
                minCropBoxWidth: 350,
                minCropBoxHeight: 300,
                maxCropBoxWidth: 350,
                maxCropBoxHeight: 300
            });

            // Atualiza o texto do botão para "Alterar Imagem"
            if (selectImgBtn) {
                selectImgBtn.textContent = 'Alterar Imagem';
            }
        };
        reader.readAsDataURL(file);
    } else {
        // Se nenhum arquivo foi selecionado, volta para "Selecionar Imagem"
        if (selectImgBtn) {
            selectImgBtn.textContent = 'Selecionar Imagem';
        }
    }
});
