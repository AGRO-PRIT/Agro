// // const botao = document.getElementById('editarPerfil');
// // const formulario = document.getElementById('formularioPerfil');
// // const editPerfilForm = document.getElementById('editPerfilForm');
// // const closeBtn = document.querySelector('.modal-content-EditPerfil .close');
// // const fotoPerfilInput = document.getElementById('fotoPerfilInput');
// // const previewFotoPerfil = document.getElementById('previewFotoPerfil');

// // // Carrega os dados do perfil
// // async function carregarPerfil() {
// //   try {
// //     const response = await fetch('/perfil');
// //     const data = await response.json();
    
// //     if (data.success) {
// //       document.getElementById('nomeUsuario').value = data.data.NomeUsuario || '';
// //       document.getElementById('descriptionboxPerfil').value = data.data.Descricao || '';
      
// //       if (data.data.FotoUrl) {
// //         previewFotoPerfil.src = data.data.FotoUrl;
// //         // Guarda a URL atual para resetar se cancelar
// //         fotoPerfilInput.dataset.currentImage = data.data.FotoUrl;
// //       }
// //     }
// //   } catch (error) {
// //     console.error('Erro ao carregar perfil:', error);
// //   }
// // }

// // // Abrir modal
// // botao.addEventListener('click', () => {
// //   formulario.style.display = 'flex';
// //   carregarPerfil();
// // });

// // // Fechar modal
// // closeBtn.addEventListener('click', () => {
// //   formulario.style.display = 'none';
// //   // Reseta para a imagem original
// //   if (fotoPerfilInput.dataset.currentImage) {
// //     previewFotoPerfil.src = fotoPerfilInput.dataset.currentImage;
// //   }
// //   fotoPerfilInput.value = ''; // Limpa o input file
// // });

// // // Preview da imagem
// // fotoPerfilInput.addEventListener('change', function(e) {
// //   if (e.target.files && e.target.files[0]) {
// //     const reader = new FileReader();
// //     reader.onload = function(event) {
// //       previewFotoPerfil.src = event.target.result;
// //     };
// //     reader.readAsDataURL(e.target.files[0]);
// //   }
// // });

// // // Enviar formulário
// // editPerfilForm.addEventListener('submit', async (e) => {
// //   e.preventDefault();
  
// //   const formData = new FormData(editPerfilForm);
  
// //   try {
// //     const response = await fetch('/perfil', {
// //       method: 'POST',
// //       body: formData
// //     });
    
// //     const data = await response.json();
    
// //     if (data.success) {
// //       alert('Perfil atualizado com sucesso!');
// //       location.reload(); // Recarrega para ver as mudanças
// //     } else {
// //       alert('Erro: ' + (data.message || 'Erro ao atualizar'));
// //     }
// //   } catch (error) {
// //     console.error('Erro:', error);
// //     alert('Erro ao atualizar perfil');
// //   }
// // });

// // // Carrega os dados iniciais
// // document.addEventListener('DOMContentLoaded', () => {
// //   // Atualiza a foto na página principal
// //   carregarPerfil().then(() => {
// //     const fotoMain = document.querySelector('.imagem-perfil img');
// //     if (fotoMain && previewFotoPerfil.src) {
// //       fotoMain.src = previewFotoPerfil.src;
// //     }
// //   });
// // });

// document.addEventListener('DOMContentLoaded', function() {
//     const botaoEditar = document.getElementById('editarPerfil');
//     const formulario = document.getElementById('formularioPerfil');
//     const closeBtn = formulario.querySelector('.close');
//     const fotoInput = document.getElementById('fotoPerfil');
//     const previewImg = document.getElementById('previewFotoPerfil');
//     const editForm = document.getElementById('editPerfilForm');
//     const btnRemoverFoto = document.getElementById('btnRemoverFoto');
//     const inputRemoverFoto = document.getElementById('removerFoto');


//     // Abrir modal
//     botaoEditar.addEventListener('click', () => {
//         formulario.style.display = 'flex';
//     });

//     // Fechar modal
//     closeBtn.addEventListener('click', () => {
//         formulario.style.display = 'none';
//     });

//     // Preview da imagem
//     fotoInput.addEventListener('change', function(e) {
//         if (e.target.files && e.target.files[0]) {
//             const reader = new FileReader();
//             reader.onload = function(event) {
//                 previewImg.src = event.target.result;
//             };
//             reader.readAsDataURL(e.target.files[0]);
//         }
//     });

//     // Remover foto
//     if (btnRemoverFoto) {
//         btnRemoverFoto.addEventListener('click', function() {
//             if (confirm('Tem certeza que deseja remover sua foto de perfil?')) {
//                 previewImg.src = 'imagens/imagemNaoLoad.png';
//                 inputRemoverFoto.value = 'true';
//                 this.style.display = 'none';
//             }
//         });
//     }

//     // Enviar formulário
//     editForm.addEventListener('submit', async function(e) {
//         e.preventDefault();
        
//         const formData = new FormData(this);

//         try {
//             const response = await fetch('/perfil', {
//                 method: 'POST',
//                 body: formData
//             });
            
//             const data = await response.json();
            
//             if (data.success) {
//                 alert('Perfil atualizado com sucesso!');
//                 location.reload();
//             } else {
//                 alert('Erro: ' + (data.message || 'Erro ao atualizar perfil'));
//             }
//         } catch (error) {
//             console.error('Erro:', error);
//             alert('Erro ao atualizar perfil');
//         }
//     });
// });


document.addEventListener('DOMContentLoaded', function() {
    const botaoEditar = document.getElementById('editarPerfil');
    const formulario = document.getElementById('formularioPerfil');
    const closeBtn = formulario.querySelector('.close');
    const fotoInput = document.getElementById('fotoPerfilInput');
    const previewImg = document.getElementById('previewFotoPerfil');
    const editForm = document.getElementById('editPerfilForm');
    const btnRemoverFoto = document.getElementById('btnRemoverFoto');
    const inputRemover = document.getElementById('removerFoto');
    const selectImgBtn = document.querySelector('.SelectImg');

    // Abrir modal
    botaoEditar.addEventListener('click', async () => {
        formulario.style.display = 'flex';

        try {
            const response = await fetch('/perfil');
            const data = await response.json();

            if (data.success) {
                document.getElementById('nomeUsuario').value = data.data.NomeUsuario || '';
                document.getElementById('descriptionboxPerfil').value = data.data.Descricao || '';

                if (data.data.ImgPathPerfil) {
                    previewImg.src = `/imagens/perfil/${data.data.ImgPathPerfil}`;
                    if (btnRemoverFoto) btnRemoverFoto.style.display = 'inline-block';
                    if (selectImgBtn) selectImgBtn.textContent = 'Alterar Foto';
                } else {
                    previewImg.src = 'imagens/imagemNaoLoad.png';
                    if (btnRemoverFoto) btnRemoverFoto.style.display = 'none';
                    if (selectImgBtn) selectImgBtn.textContent = 'Selecionar Foto';
                }
                inputRemover.value = 'false'; // Reset removal flag on open
            }
        } catch (error) {
            console.error('Erro ao carregar perfil:', error);
        }
    });

    // Fechar modal
    closeBtn.addEventListener('click', () => {
        formulario.style.display = 'none';
        // Destrói o cropper e reseta a visualização
        CropperUtils.destroyCropper();
        CropperUtils.hideCropperContainer('cropperContainerPerfil');
        document.getElementById('imagePreviewContainerPerfil').style.display = 'block';
        fotoInput.value = ''; // Limpa o input file
    });

    // Preview da imagem com cropper
    fotoInput.addEventListener('change', function(e) {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = function(event) {
                // Esconde o preview e mostra o cropper
                document.getElementById('imagePreviewContainerPerfil').style.display = 'none';
                CropperUtils.showCropperContainer('cropperContainerPerfil');

                const cropperImg = document.getElementById('cropperImagePerfil');
                cropperImg.src = event.target.result;

                // Inicializa o cropper com aspecto quadrado para perfil
                CropperUtils.initCropper(cropperImg, {
                    aspectRatio: 1, // quadrado
                    minCropBoxWidth: 300,
                    minCropBoxHeight: 300,
                    maxCropBoxWidth: 300,
                    maxCropBoxHeight: 300
                });

                inputRemover.value = 'false'; // Cancela a remoção se selecionar nova imagem
                if (btnRemoverFoto) btnRemoverFoto.style.display = 'inline-block';

                // Atualiza dinamicamente o texto do botão para "Alterar Foto"
                if (selectImgBtn) {
                    selectImgBtn.textContent = 'Alterar Foto';
                    selectImgBtn.style.display = 'inline-block';
                }
            };
            reader.readAsDataURL(file);
        }
    });

    // Remover foto
    if (btnRemoverFoto) {
        btnRemoverFoto.addEventListener('click', function() {
            if (confirm('Tem certeza que deseja remover sua foto de perfil?')) {
                previewImg.src = 'imagens/imagemNaoLoad.png';
                inputRemover.value = 'true';
                this.style.display = 'none';
                if (selectImgBtn) {
                    selectImgBtn.textContent = 'Selecionar Foto';
                }
                // Reset to preview state
                CropperUtils.destroyCropper();
                CropperUtils.hideCropperContainer('cropperContainerPerfil');
                document.getElementById('imagePreviewContainerPerfil').style.display = 'block';
                fotoInput.value = '';
            }
        });
    }

    // Enviar formulário
    editForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const formData = new FormData(this);

        // Se há um cropper ativo, obtém a imagem cortada
        if (CropperUtils.cropper) {
            try {
                const croppedBlob = await CropperUtils.getCroppedBlob(CropperUtils.cropper);
                if (croppedBlob) {
                    formData.set('fotoPerfil', croppedBlob, 'perfil.jpg'); // Substitui o arquivo original pelo cortado
                }
            } catch (error) {
                console.error('Erro ao obter imagem cortada:', error);
            }
        }

        try {
            const response = await fetch('/perfil', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                notify("Sucesso", "Perfil atualizado com sucesso!", "success", "right bottom");
                // Força o recarregamento da imagem adicionando timestamp
                if (data.ImgPathPerfil) {
                    document.querySelector('.imagem-perfil img').src =
                        `/imagens/perfil/${data.ImgPathPerfil}?v=${Date.now()}`;
                }
                location.reload();
            } else {
                notify("Erro", data.message || 'Erro ao atualizar perfil', "error", "right bottom");
            }
        } catch (error) {
            console.error('Erro:', error);
            notify("Erro", "Erro ao atualizar perfil", "error", "right bottom");
        }
    });
});
