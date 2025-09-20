// SUA FUNÇÃO ORIGINAL DE ATIVAR VERDE (MANTIDA)
function ativarVerde(inputId, labelId) {
    const input = document.getElementById(inputId);
    const label = document.getElementById(labelId);

    input.addEventListener("change", () => {
        if (input.files.length > 0) {
            label.classList.add("verde"); 
        } else {
            label.classList.remove("verde"); 
        }
    });
}

// NOVA FUNÇÃO PARA ENVIAR AO BACKEND (mantendo sua lógica)
async function adicionarComentario(produtoId) {
    const input = document.getElementById("novoComentario");
    const texto = input.value.trim();
    
    // Nota padrão 5 estrelas (como você tinha)
    const nota = document.querySelector('input[name="rating"]:checked')?.value || 5;

    const files = [
        document.getElementById("imagem1").files[0],
        document.getElementById("imagem2").files[0],
        document.getElementById("imagem3").files[0]
    ].filter(Boolean);

    // SUA VALIDAÇÃO ORIGINAL (MANTIDA)
    if (texto === "" && files.length === 0) return;

    try {
        const formData = new FormData();
        formData.append('produtoId', produtoId);
        formData.append('nota', nota);
        formData.append('comentario', texto);

        // Adicionar arquivos (agora vai para o backend real)
        files.forEach((file, index) => {
            formData.append('imagensAvaliacao', file);
        });

        const response = await fetch('/avaliacao/criar', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (result.success) {
            alert("Avaliação enviada com sucesso!");
            location.reload(); // Recarrega para mostrar avaliação REAL do banco
        } else {
            alert("Erro ao enviar avaliação: " + result.message);
        }
    } catch (error) {
        console.error("Erro:", error);
        alert("Erro ao enviar avaliação.");
    }
}

// SUA FUNÇÃO ORIGINAL DE PREVIEW (AGORA MELHORADA)
function setupImagePreview() {
    const inputs = document.querySelectorAll('input[type="file"]');
    const previewContainer = document.getElementById('image-preview-container');

    inputs.forEach(input => {
        input.addEventListener('change', function(e) {
            previewContainer.innerHTML = '';
            
            // Coletar TODAS as imagens de TODAS as inputs
            const allFiles = [];
            inputs.forEach(inp => {
                if (inp.files.length > 0) {
                    for (let i = 0; i < inp.files.length; i++) {
                        allFiles.push(inp.files[i]);
                    }
                }
            });

            // Mostrar preview (mantendo seu estilo)
            allFiles.forEach(file => {
                if (file.type.startsWith('image/')) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        const img = document.createElement('img');
                        img.src = e.target.result;
                        img.style.maxWidth = '80px';
                        img.style.maxHeight = '80px';
                        img.style.margin = '2px';
                        img.style.borderRadius = '5px';
                        img.style.objectFit = 'cover';
                        previewContainer.appendChild(img);
                    };
                    reader.readAsDataURL(file);
                }
            });
        });
    });
}

// FUNÇÕES DO MENU DE 3 PONTINHOS (MANTIDAS)
// FUNÇÃO CORRIGIDA PARA APAGAR DO BANCO
async function apagarComentario(avaliacaoId) {
    if (!confirm('Tem certeza que deseja apagar esta avaliação?')) {
        return;
    }

    try {
        const response = await fetch(`/avaliacao/apagar/${avaliacaoId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (result.success) {
            alert('Avaliação apagada com sucesso!');
            location.reload(); // Recarrega a página para atualizar
        } else {
            alert('Erro ao apagar avaliação: ' + result.message);
        }
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao apagar avaliação');
    }
}

function denunciarComentario(avaliacaoId) {
    alert("Comentário denunciado!");
}

// INICIALIZAÇÃO (MANTENDO SUAS FUNÇÕES)
document.addEventListener('DOMContentLoaded', function() {
    // SUAS FUNÇÕES ORIGINAIS
    ativarVerde("imagem1", "label1");
    ativarVerde("imagem2", "label2");
    ativarVerde("imagem3", "label3");
    
    // NOVA FUNÇÃO DE PREVIEW
    setupImagePreview();
});