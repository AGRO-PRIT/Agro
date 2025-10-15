// Array para armazenar os itens do carrinho
let cartItems = [];

// Função para atualizar o resumo do carrinho
function updateCartSummary() {
    const cartSummary = document.querySelector('.cart-summary');
    cartSummary.innerHTML = ''; // Limpa o conteúdo atual

    if (cartItems.length === 0) {
        cartSummary.innerHTML = 'Seu carrinho está vazio.';
    } else {
        let totalPrice = 0;

        cartItems.forEach((item, index) => {
            const itemElement = document.createElement('section');
            itemElement.style.display = 'flex';
            itemElement.style.alignItems = 'center';
            itemElement.style.marginBottom = '10px';
            itemElement.style.justifyContent = 'space-between'; 

            // Imagem do produto no resumo
            const imgElement = document.createElement('img');
            imgElement.src = item.image; // Imagem do item
            imgElement.alt = item.name;
            imgElement.style.width = '50px';
            imgElement.style.height = '50px';
            imgElement.style.objectFit = 'cover';
            imgElement.style.marginRight = '10px';

            // Nome do produto e preço unitário
            const infoElement = document.createElement('section');
            const nameElement = document.createElement('p');
            nameElement.textContent = item.name;
            nameElement.style.margin = '0'; 

            const priceElement = document.createElement('p');
            priceElement.textContent = `Preço: R$ ${item.price.toFixed(2).replace('.', ',')}`;
            priceElement.style.margin = '0'; 

            infoElement.appendChild(nameElement);
            infoElement.appendChild(priceElement);

            // Botão de menos
            const decreaseButton = document.createElement('button');
            decreaseButton.textContent = '-';
            decreaseButton.style.width = '30px'; 
            decreaseButton.style.height = '30px';
            decreaseButton.style.marginRight = '5px';
            decreaseButton.style.cursor = 'pointer'; 
            decreaseButton.style.backgroundColor = '#f2f2f2'; 
            decreaseButton.style.border = 'none';
            decreaseButton.style.borderRadius = '5px';

            // Adiciona evento de pressionar o botão de diminuir
            decreaseButton.addEventListener('mousedown', () => {
                updateQuantity(index, -1); // Atualiza imediatamente ao pressionar
            });

            // Input de quantidade
            const quantityInput = document.createElement('input');
            quantityInput.type = 'number';
            quantityInput.value = item.quantity || 1;
            quantityInput.min = 1;
            quantityInput.style.width = '50px';
            quantityInput.style.textAlign = 'center';
            quantityInput.style.margin = '0 5px'; 
            quantityInput.style.border = 'none'; 
            quantityInput.style.backgroundColor = 'transparent'; 
            quantityInput.style.outline = 'none';

            quantityInput.addEventListener('change', (e) => {
                item.quantity = parseInt(e.target.value);
                updateCartSummary(); // Atualiza o resumo quando a quantidade muda
            });

            // Botão de mais
            const increaseButton = document.createElement('button');
            increaseButton.textContent = '+';
            increaseButton.style.width = '30px'; 
            increaseButton.style.height = '30px';
            increaseButton.style.marginLeft = '5px';
            increaseButton.style.cursor = 'pointer'; 
            increaseButton.style.backgroundColor = '#f2f2f2'; 
            increaseButton.style.border = 'none';
            increaseButton.style.borderRadius = '5px';

            // Adiciona evento de pressionar o botão
            increaseButton.addEventListener('mousedown', () => {
                updateQuantity(index, 1); // Atualiza imediatamente ao pressionar
            });

            // Calcula o preço total do item com base na quantidade
            const itemTotalPrice = item.price * item.quantity;
            totalPrice += itemTotalPrice;

            // Alinha os elementos à direita
            const controlsContainer = document.createElement('section');
            controlsContainer.style.display = 'flex';
            controlsContainer.style.alignItems = 'center';
            controlsContainer.style.marginLeft = 'auto'; // Faz o container ocupar o espaço restante
            controlsContainer.appendChild(decreaseButton);
            controlsContainer.appendChild(quantityInput);
            controlsContainer.appendChild(increaseButton);

            // Adiciona imagem, informações e controle de quantidade ao item do carrinho
            itemElement.appendChild(imgElement);
            itemElement.appendChild(infoElement);
            itemElement.appendChild(controlsContainer);
            cartSummary.appendChild(itemElement);
        });

        // Exibir o preço total e o botão "Ir para o Carrinho" lado a lado
        const totalAndButtonContainer = document.createElement('section');
        totalAndButtonContainer.style.display = 'flex';
        totalAndButtonContainer.style.alignItems = 'center'; // Alinha verticalmente
        totalAndButtonContainer.style.justifyContent = 'space-between'; // Espaço entre os elementos
        totalAndButtonContainer.style.marginTop = '10px'; // Adiciona espaço acima

        // Exibir o preço total
        const totalPriceElement = document.createElement('p');
        totalPriceElement.textContent = `Preço Total: R$ ${totalPrice.toFixed(2).replace('.', ',')}`;
        totalPriceElement.style.fontWeight = 'bold';
        totalPriceElement.style.fontSize = '18px';
        totalPriceElement.style.color = '#493A31';
        totalAndButtonContainer.appendChild(totalPriceElement);

        // Botão "Ir para o Carrinho"
        const goToCartButton = document.createElement('a');
        goToCartButton.href = '/carrinho'; // Link para a página do carrinho
        goToCartButton.textContent = 'Ir para o Carrinho';
        goToCartButton.style.backgroundColor = '#5AA504';
        goToCartButton.style.color = 'white';
        goToCartButton.style.padding = '10px';
        goToCartButton.style.width = '150px';
        goToCartButton.style.borderRadius = '5px';
        goToCartButton.style.textDecoration = 'none';
        goToCartButton.style.marginLeft = '10px'; // Adiciona espaço à esquerda
        totalAndButtonContainer.appendChild(goToCartButton);

        cartSummary.appendChild(totalAndButtonContainer); // Adiciona o container com preço total e botão ao resumo
    }
}

async function atualizarQuantidadeNoBanco(produtoId, change) {
    try {
        const response = await fetch('/atualizar-quantidade', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                produtoId: produtoId,
                change: change
            })
        });
        
        if (response.ok) {
            const data = await response.json();
            return { success: true, novaQuantidade: data.novaQuantidade };
        }
        return { success: false };
    } catch (error) {
        console.error('Erro ao atualizar quantidade:', error);
        return { success: false };
    }
}


async function updateQuantity(index, change) {
    if (cartItems[index]) {
        const quantidadeAtual = cartItems[index].quantity;
        const novaQuantidade = quantidadeAtual + change;

        // Não deixa quantidade menor que 1
        if (novaQuantidade < 1) {
            cartItems[index].quantity = 1;
            return;
        }

        // Atualiza frontend primeiro (feedback instantâneo)
        cartItems[index].quantity = novaQuantidade;
        updateCartSummary();
        
        // Atualiza contador
        updateCartCountFrontend();

        // Atualiza banco de dados (em segundo plano)
        const resultado = await atualizarQuantidadeNoBanco(cartItems[index].id, change);
        
        if (!resultado.success) {
            // Se falhou no banco, reverte frontend
            cartItems[index].quantity = quantidadeAtual;
            updateCartSummary();
            updateCartCountFrontend();
            notify("Erro", "Erro ao atualizar quantidade. Tente novamente.", "error", "right bottom");
        } else if (resultado.novaQuantidade) {
            // Sincroniza com possível ajuste do backend
            cartItems[index].quantity = resultado.novaQuantidade;
            updateCartSummary();
        }
    }
}

const addToCartButtons = document.querySelectorAll('.add-to-cart, .botao-add, .botao-adicionar');

// Adiciona o evento de clique para cada botão
addToCartButtons.forEach(button => {
    button.addEventListener('click', () => {
        const productInfo = button.closest('.box-produto, .carousel-item, .carousel-item2, .info-geral'); // Usa closest para buscar o container correto
        const productName = productInfo.querySelector('.product-name, .nome-produto, .tittle-p').textContent; // Nome do produto
        const productPrice = parseFloat(productInfo.querySelector('.product-price, .valor-produto, .price-p').textContent.replace('R$', '').trim()); // Preço do produto
        const productImage = productInfo.querySelector('img').src; // Busca a imagem diretamente dentro do container correto

        // Obtém a quantidade selecionada pelo usuário no input
        const quantityInput = productInfo.querySelector('.botao-quantidade');
        let selectedQuantity = parseInt(quantityInput.value); // Pega a quantidade inserida
        if (isNaN(selectedQuantity) || selectedQuantity < 1) {
            selectedQuantity = 1; // Valor padrão caso seja inválido
        }

        // Verifica se o produto já está no carrinho
        const existingItemIndex = cartItems.findIndex(item => item.name === productName);
        if (existingItemIndex !== -1) {
            // Se o produto já estiver no carrinho, aumenta a quantidade corretamente
            cartItems[existingItemIndex].quantity += selectedQuantity;
        } else {
            // Adiciona o produto ao array cartItems com nome, preço, imagem e quantidade inicial
            cartItems.push({
                name: productName,
                price: productPrice,
                image: productImage,
                quantity: selectedQuantity
            });
        }

        // Atualiza a contagem total de itens no carrinho
        const cartCount = document.getElementById('cart-count');
        cartCount.textContent = cartItems.reduce((total, item) => total + item.quantity, 0);
        cartCount.style.display = 'block'; // Mostra o contador

        // Atualiza o resumo do carrinho
        updateCartSummary();
    });
});

// Função para mostrar mensagem de produto adicionado
function showAddedMessage(productName, productImage, totalQuantity) {
    const message = document.createElement('section');
    message.style.position = 'fixed';
    message.style.bottom = '20px';
    message.style.left = '85%';
    message.style.transform = 'translateX(-50%)'; // Centraliza horizontalmente
    message.style.backgroundColor = '#5AA504';
    message.style.color = 'white';
    message.style.padding = '25px';
    message.style.width = '550px';
    message.style.borderRadius = '10px';
    message.style.display = 'flex';
    message.style.alignItems = 'center';
    message.style.justifyContent = 'center'; // Centraliza o conteúdo
    message.style.zIndex = '1000';
    message.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.1)'; // Adiciona uma sombra suave

    
    // Imagem do produto
    const imgElement = document.createElement('img');
    imgElement.src = productImage;
    imgElement.alt = productName;
  imgElement.style.width = 'auto';
    imgElement.style.height = '50px';
    imgElement.style.display = 'block';
    imgElement.style.objectFit = 'cover';
    imgElement.style.marginRight = '5px';

    // Texto com o nome do produto
    const textElement = document.createElement('span');
    textElement.textContent = `${productName} Adicionado ao carrinho! `;
    message.style.fontSize = '20px'; // Ajusta o tamanho da fonte para centralizar melhor

    // Ícone de verificação 
    const iconElement = document.createElement('i');
    iconElement.classList.add('fas', 'fa-check-circle');
    iconElement.style.fontSize = '20px'; 
    iconElement.style.marginLeft = '10px';
    iconElement.style.color = 'white'; 

    // Adiciona a imagem, o texto e o ícone ao pop-up
    message.appendChild(imgElement);
    message.appendChild(textElement);
    message.appendChild(iconElement);

    document.body.appendChild(message);

    // Remove a mensagem após 3 segundos
    setTimeout(() => {
        message.remove();
    }, 3000);
}

// Seleciona os elementos do carrinho e o resumo

const cartIcon = document.querySelector('.carrinho');

// Exibe o resumo do carrinho ao passar o mouse
cartIcon.addEventListener('mouseenter', () => {
    if (cartItems.length > 0) { // Verifica se há itens no carrinho
        updateCartSummary(); // Atualiza o resumo do carrinho
        const cartSummary = document.querySelector('.cart-summary');
        cartSummary.style.display = 'block'; // Mostra o resumo
    }
    
});

// Oculta o resumo do carrinho quando o mouse sai
cartIcon.addEventListener('mouseleave', () => {
    const cartSummary = document.querySelector('.cart-summary');
    cartSummary.style.display = 'none'; // Oculta o resumo
});


// FUNÇÃO INPUT.

// Função para incrementar e decrementar a quantidade
function updateQuantityInput(increase) {
    const quantityInput = document.querySelector('.botao-quantidade');
    let currentQuantity = parseInt(quantityInput.value);

    if (increase) {
        currentQuantity++;
    } else {
        currentQuantity--;
    }

    if (currentQuantity < 1) {
        currentQuantity = 1; // Não deixa diminuir abaixo de 1
    }

    quantityInput.value = currentQuantity;
}

// Função para adicionar ao carrinho
function addToCart() {
    const productName = document.querySelector('.tittle-p').textContent;
    const productPrice = parseFloat(document.querySelector('.price-p').textContent.replace('R$', '').trim());
    const productImage = document.querySelector('.info-imagem img').src;
    const productQuantity = parseInt(document.querySelector('.botao-quantidade').value);

    // Verifica se o produto já está no carrinho
    const existingItemIndex = cartItems.findIndex(item => item.name === productName);
    if (existingItemIndex !== -1) {
        // Se o produto já estiver no carrinho, aumenta a quantidade
        cartItems[existingItemIndex].quantity += productQuantity;
    } else {
        // Adiciona o produto ao carrinho
        cartItems.push({
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: productQuantity
        });
    }

    // Atualiza a mensagem com a quantidade total
    showAddedMessage(productName, productImage, productQuantity);

    // Atualiza o resumo do carrinho
    updateCartSummary();
}

// Evento para incrementar e decrementar a quantidade
document.querySelector('.mais').addEventListener('click', () => updateQuantityInput(true));
document.querySelector('.menos').addEventListener('click', () => updateQuantityInput(false));

// Evento de clique no botão "Adicionar"
document.querySelector('.botao-add').addEventListener('click', addToCart);