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