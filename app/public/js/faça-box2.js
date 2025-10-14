document.addEventListener("DOMContentLoaded", () => {
    const botoes = document.querySelectorAll(".selectionBox");

    botoes.forEach(botao => {
        botao.addEventListener("click", () => {
            // Remove a seleção anterior
            document.querySelectorAll(".TipoBox").forEach(secao => {
                secao.classList.remove("selecionada");
                const botaoSecao = secao.querySelector(".selectionBox");
                botaoSecao.textContent = "SELECIONAR";
            });

            // Adiciona seleção na seção clicada
            const secaoSelecionada = botao.closest(".TipoBox");
            secaoSelecionada.classList.add("selecionada");
            botao.textContent = "SELECIONADO";
        });
    });
});
