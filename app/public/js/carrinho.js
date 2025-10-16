

let cartItems = [];

async function adicionarAoCarrinhoAPI(produtoId, preco) {
    try {
        const response = await fetch('/addItem', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                id: produtoId,
                preco: preco
            })
        });
        
        if (response.ok) {
            return true;
        }
        return false;
    } catch (error) {
        console.error('Erro ao adicionar ao carrinho:', error);
        return false;
    }
}

function usuarioEstaLogado() {
    return typeof usuario !== 'undefined' && usuario !== null && usuario.id;
}

function usuarioEhCliente() {
    return usuarioEstaLogado() && usuario.isCliente;
}

if (document.readyState == "loading") {
    document.addEventListener("DOMContentLoaded", ready);
} else {
    ready();
}

var totalAmount = "0,00";

function saveCartToLocalStorage() {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
}

function loadCartFromLocalStorage() {
    const saved = localStorage.getItem('cartItems');
    if (saved) {
        cartItems = JSON.parse(saved);
        
        // Atualiza contador
        const cartCount = document.getElementById('cart-count');
        if (cartCount) {
            const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'block' : 'none';
        }
    }
}

// async function loadCartFromServer() {
//     try {
//         const response = await fetch('/get-carrinho-itens');
//         if (response.ok) {
//             const itensDoBanco = await response.json();
            
//             cartItems = itensDoBanco.map(item => ({
//                 id: item.Produtosid, // ← AGORA INCLUI O ID!
//                 name: item.NomeProduto,
//                 price: Number(item.Valor),
//                 image: item.ImgPath ? `/imagens/produtos/${item.ImgPath}` : 'imagens/produto-placeholder.png',
//                 quantity: item.Quantidade
//             }));
            
            
//             updateCartCountFrontend();
//         }
//     } catch (error) {
//         console.error('Erro ao carregar carrinho:', error);
//     }
// }

async function loadCartFromServer() {
    try {
        const response = await fetch('/get-carrinho-itens');
        if (response.ok) {
            const itensDoBanco = await response.json();
            
            // ✅ ATUALIZA O ARRAY LOCAL com dados do banco
            cartItems = itensDoBanco.map(item => ({
                id: item.Produtosid,
                name: item.NomeProduto,
                price: Number(item.Valor),
                image: item.ImgPath ? `/imagens/produtos/${item.ImgPath}` : 'imagens/produto-placeholder.png',
                quantity: item.Quantidade
            }));
            
            updateCartCountFrontend();
            updateCartSummary(); // ✅ Atualiza o hover também
            
        }
    } catch (error) {
        console.error('Erro ao carregar carrinho:', error);
    }
}

function updateCartCountFrontend() {
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'block' : 'none';
    }
}

function ready() {
    // 1. SEMPRE atualiza o contador (em qualquer página)
    loadCartFromServer();
    loadCartFromLocalStorage();
    atualizarContadorCarrinho();
    setupCartHover();
    
    // Verificar se houve sucesso no pagamento
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('sucesso') === '1') {
        notify("Sucesso", "Pagamento aprovado! Seu pedido foi processado com sucesso.", "success", "right bottom");
        // Limpar parâmetros da URL
        window.history.replaceState({}, document.title, window.location.pathname);
    }
    
    // 2. Só inicializa os event listeners se os elementos existirem
    const addToCartButtons = document.getElementsByClassName("add-to-cart");
    if (addToCartButtons.length > 0) {
        for (var i = 0; i < addToCartButtons.length; i++) {
            addToCartButtons[i].addEventListener("click", addProductToCart);
        }
    }

       const isCarrinhoPage = document.querySelector('.cart-itens');
    if (isCarrinhoPage) {
        setupCarrinhoPage();
    }
    
    // 5. Só inicializa lógica de produto se estiver na página de produto
    if (isProdutoPage()) {
        setupProdutoPage();
    }
}

function isProdutoPage() {
    return document.querySelector('.botao-add') !== null;
}

function setupCarrinhoPage() {
    const removeProductButtons = document.getElementsByClassName("excluir");
    for (var i = 0; i < removeProductButtons.length; i++) {
        removeProductButtons[i].addEventListener("click", removeProduct);
    }

    const removeImageButtons = document.getElementsByClassName("removimg");
    for (var i = 0; i < removeImageButtons.length; i++) {
        removeImageButtons[i].addEventListener("click", removeProduct);
    }

        const quantityInputs = document.getElementsByClassName("product-quantity");
        for (var i = 0; i < quantityInputs.length; i++) {
            quantityInputs[i].addEventListener("change", updateTotal);
        }

        setupQuantityInputs();

        const increaseQuantityButtons = document.getElementsByClassName("mais");
        for (let i = 0; i < increaseQuantityButtons.length; i++) {
            increaseQuantityButtons[i].addEventListener("click", increaseQuantity);
        }

        const decreaseQuantityButtons = document.getElementsByClassName("menos");
        for (let i = 0; i < decreaseQuantityButtons.length; i++) {
            decreaseQuantityButtons[i].addEventListener("click", decreaseQuantity);
        }


        
        updateTotal();
        updateCartCount();
    }

    function setupProdutoPage() {
    const maisButton = document.querySelector('.mais');
    const menosButton = document.querySelector('.menos');
    const addButton = document.querySelector('.botao-add');
    
    if (maisButton && menosButton && addButton) {
        maisButton.addEventListener('click', () => updateQuantityInput(true));
        menosButton.addEventListener('click', () => updateQuantityInput(false));
        addButton.addEventListener('click', addToCart);
    }
}


function setupCartHover() {
    const cartIcon = document.querySelector('.carrinho');
    
    
    if (!cartIcon) return;
    
    cartIcon.addEventListener('mouseenter', function() {
        
        showCartSummary();
    });
    
    cartIcon.addEventListener('mouseleave', function() {
        
        hideCartSummary();
    });
}

function showCartSummary() {
   
    if (cartItems.length === 0) {
        
        return;
    }
    updateCartSummary();
    const cartSummary = document.querySelector('.cart-summary');
    
    if (cartSummary) {
        cartSummary.style.display = 'block';
       
    }
}

function hideCartSummary() {
    const cartSummary = document.querySelector('.cart-summary');
    if (cartSummary) cartSummary.style.display = 'none';
}

function updateCartSummary() {
    const cartSummary = document.querySelector('.cart-summary');
    cartSummary.innerHTML = ''; 

    // if (cartItems.length === 0) {
    //     cartSummary.innerHTML = 'Seu carrinho está vazio.';
    // } else {
         if (cartItems.length === 0) {
        cartSummary.innerHTML = 'Seu carrinho está vazio.';
        return;
    } else {
    
        let totalPrice = 0;

        cartItems.forEach((item, index) => {
            const price = Number(item.price);
            const itemElement = document.createElement('section');
            itemElement.style.display = 'flex';
            itemElement.style.alignItems = 'center';
            itemElement.style.marginBottom = '10px';
            itemElement.style.justifyContent = 'space-between'; 

           
            const imgElement = document.createElement('img');
            imgElement.src = item.image; 
            imgElement.alt = item.name;
            imgElement.style.width = '50px';
            imgElement.style.height = '50px';
            imgElement.style.objectFit = 'cover';
            imgElement.style.marginRight = '10px';

           
            const infoElement = document.createElement('section');
            const nameElement = document.createElement('p');
            nameElement.textContent = item.name;
            nameElement.style.margin = '0'; 

            const priceElement = document.createElement('p');
            priceElement.textContent = `Preço: R$ ${price.toFixed(2).replace('.', ',')}`; 
            priceElement.style.margin = '0';

            infoElement.appendChild(nameElement);
            infoElement.appendChild(priceElement);

           
            const decreaseButton = document.createElement('button');
            decreaseButton.textContent = '-';
            decreaseButton.style.width = '30px'; 
            decreaseButton.style.height = '30px';
            decreaseButton.style.marginRight = '5px';
            decreaseButton.style.cursor = 'pointer'; 
            decreaseButton.style.backgroundColor = '#f2f2f2'; 
            decreaseButton.style.border = 'none';
            decreaseButton.style.borderRadius = '5px';

            
            decreaseButton.addEventListener('click', async () => {
    await updateQuantity(index, -1); 
});
           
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
                updateCartSummary(); 
            });

            const increaseButton = document.createElement('button');
            increaseButton.textContent = '+';
            increaseButton.style.width = '30px'; 
            increaseButton.style.height = '30px';
            increaseButton.style.marginLeft = '5px';
            increaseButton.style.cursor = 'pointer'; 
            increaseButton.style.backgroundColor = '#f2f2f2'; 
            increaseButton.style.border = 'none';
            increaseButton.style.borderRadius = '5px';

           
            increaseButton.addEventListener('click', async () => {
    await updateQuantity(index, 1); 
});

            
            const itemTotalPrice = price * item.quantity; 
            totalPrice += itemTotalPrice;

           
            const controlsContainer = document.createElement('section');
            controlsContainer.style.display = 'flex';
            controlsContainer.style.alignItems = 'center';
            controlsContainer.style.marginLeft = 'auto'; 
            controlsContainer.appendChild(decreaseButton);
            controlsContainer.appendChild(quantityInput);
            controlsContainer.appendChild(increaseButton);

      
            itemElement.appendChild(imgElement);
            itemElement.appendChild(infoElement);
            itemElement.appendChild(controlsContainer);
            cartSummary.appendChild(itemElement);
        });

       
        const totalAndButtonContainer = document.createElement('section');
        totalAndButtonContainer.style.display = 'flex';
        totalAndButtonContainer.style.alignItems = 'center'; 
        totalAndButtonContainer.style.justifyContent = 'space-between'; 
        totalAndButtonContainer.style.marginTop = '10px';

        
        const totalPriceElement = document.createElement('p');
        totalPriceElement.textContent = `Preço Total: R$ ${totalPrice.toFixed(2).replace('.', ',')}`;
        totalPriceElement.style.fontWeight = 'bold';
        totalPriceElement.style.fontSize = '18px';
        totalPriceElement.style.color = '#493A31';
        totalAndButtonContainer.appendChild(totalPriceElement);

        
        const goToCartButton = document.createElement('a');
        goToCartButton.href = '/carrinho'; 
        goToCartButton.textContent = 'Ir para o Carrinho';
        goToCartButton.style.backgroundColor = '#5AA504';
        goToCartButton.style.color = 'white';
        goToCartButton.style.padding = '10px';
        goToCartButton.style.width = '150px';
        goToCartButton.style.borderRadius = '5px';
        goToCartButton.style.textDecoration = 'none';
        goToCartButton.style.marginLeft = '10px';
        totalAndButtonContainer.appendChild(goToCartButton);

        cartSummary.appendChild(totalAndButtonContainer);
    }
}

function updateQuantityInput(increase) {
    const quantityInput = document.querySelector('.botao-quantidade');
    let currentQuantity = parseInt(quantityInput.value);

    if (increase) {
        currentQuantity++;
    } else {
        currentQuantity--;
    }

    if (currentQuantity < 1) {
        currentQuantity = 1;
    }

    quantityInput.value = currentQuantity;
}

function addToCart() {
    const productName = document.querySelector('.tittle-p').textContent;
    const productPrice = parseFloat(document.querySelector('.price-p').textContent.replace('R$', '').trim());
    const productImage = document.querySelector('.info-imagem img').src;
    const productQuantity = parseInt(document.querySelector('.botao-quantidade').value);

     const existingItemIndex = cartItems.findIndex(item => item.name === productName);
    if (existingItemIndex !== -1) {
        cartItems[existingItemIndex].quantity += productQuantity;
    } else {
        cartItems.push({
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: productQuantity
        });
    }

  
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        cartCount.textContent = cartItems.reduce((total, item) => total + item.quantity, 0);
        cartCount.style.display = 'block';
    }

    showAddedMessage(productName, productImage);
}



async function updateQuantity(index, change) {
    if (cartItems[index]) {
        const quantidadeAtual = cartItems[index].quantity;
        const novaQuantidade = quantidadeAtual + change;

        
        if (novaQuantidade < 1) {
            cartItems[index].quantity = 1;
            return;
        }

        
        cartItems[index].quantity = novaQuantidade;
        updateCartSummary();
        updateCartCountFrontend();

        try {
            const response = await fetch('/atualizar-quantidade', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    produtoId: cartItems[index].id,
                    change: change
                })
            });
            
            if (!response.ok) {
                throw new Error('Erro no servidor');
            }

            const data = await response.json();
            
            
            if (data.novaQuantidade) {
                cartItems[index].quantity = data.novaQuantidade;
                updateCartSummary();
            }
            
        } catch (error) {
            console.error('Erro ao atualizar quantidade:', error);

            cartItems[index].quantity = quantidadeAtual;
            updateCartSummary();
            updateCartCountFrontend();
            notify("Erro", "Erro ao atualizar quantidade. Tente novamente.", "error", "right bottom");
        }
    }
}



async function finalizarCompra() {
    try {
        // Verificar se há endereço selecionado
        const enderecoSelecionado = document.querySelector('input[name="endereco"]:checked');
        if (!enderecoSelecionado) {
            notify("Aviso", "Selecione um endereço para entrega", "warning", "right bottom");
            return;
        }

        const enderecoId = enderecoSelecionado.value;
        
        // Criar preferência de pagamento no MercadoPago
        const response = await fetch('/checkout/create-preference', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                enderecoId: enderecoId
            })
        });

        const data = await response.json();
        
        if (data.success) {
            // Redirecionar para o MercadoPago
            window.location.href = data.init_point;
        } else {
            notify("Erro", "Erro ao processar pagamento. Tente novamente.", "error", "right bottom");
        }
        
    } catch (error) {
        console.error('Erro ao finalizar compra:', error);
        notify("Erro", "Erro ao processar pagamento. Tente novamente.", "error", "right bottom");
    }
}

async function verificacaoCompra() {
    try {
        // Verificar se há itens no carrinho via API
        const response = await fetch('/get-carrinho-itens');
        const itens = await response.json();
        
        if (!itens || itens.length === 0) {
            notify("Aviso", "Seu carrinho está vazio! Adicione produtos antes de finalizar a compra.", "warning", "right bottom");
            return;
        }
        
        window.location.href = "/finalizar-carrinho-endereco";
        
    } catch (error) {
        console.error('Erro ao verificar carrinho:', error);
        notify("Erro", "Erro ao verificar carrinho. Tente novamente.", "error", "right bottom");
    }
}

async function addProductToCart(event) {
    event.preventDefault();
    
    
    if (!usuarioEstaLogado()) {
        window.location.href = "/login";
        return;
    }

    if (!usuarioEhCliente()) {
        notify("Aviso", "Apenas clientes podem adicionar produtos ao carrinho", "warning", "right bottom");
        return;
    }

    const button = event.target;
    // Verifica se está na página do vendedor (usa .box-produto) ou outras páginas (usa .carousel-item)
    const productInfos = button.closest('.box-produto') || button.closest('.carousel-item');
    const productId = productInfos.getAttribute('data-id');
    // Tenta encontrar o nome do produto - funciona tanto na página do vendedor (.nome-produto) quanto nas outras páginas (.product-name)
    const productName = productInfos.querySelector('.nome-produto')?.textContent || productInfos.querySelector('.product-name')?.textContent;
    const productImage = productInfos.querySelector('img').src;

    const currentPriceElement = productInfos.querySelector(".current-price");
    let productPrice = parseFloat(currentPriceElement.innerText.replace("R$", "").replace(",", ".").trim());

    
    // [NOVO] Adiciona ao carrinho local (frontend)
    const existingItemIndex = cartItems.findIndex(item => item.name === productName);
    
    if (existingItemIndex !== -1) {
        cartItems[existingItemIndex].quantity += 1;
       
    } else {
        cartItems.push({
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: 1
        });
        
    }

    

    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;
        cartCount.style.display = 'block';
        
    }

    const success = await adicionarAoCarrinhoAPI(productId, productPrice);
    
    if (success) {
        await loadCartFromServer();
        showAddedMessage(productName, productImage);
        await atualizarContadorCarrinho();
    } else {
       notify("Erro", "Erro ao adicionar produto ao carrinho", "error", "right bottom");
        
        const index = cartItems.findIndex(item => item.name === productName);
        if (index !== -1) {
            if (cartItems[index].quantity > 1) {
                cartItems[index].quantity -= 1;
            } else {
                cartItems.splice(index, 1);
            }
            updateCartCountFrontend();
        }
    }
    
    saveCartToLocalStorage();
}


async function atualizarContadorCarrinho() {
    try {
        const response = await fetch('/get-carrinho-count');
        if (response.ok) {
            const data = await response.json();
            
            const cartCountElement = document.getElementById("cart-count");
            const cartCountTotalElement = document.querySelector(".cart-countTotal");
            
           
            if (cartCountElement) {
                cartCountElement.textContent = data.quantidade;
                if (data.quantidade > 0) {
                    cartCountElement.style.display = "inline-block";
                } else {
                    cartCountElement.style.display = "none";
                }
            }
            
            if (cartCountTotalElement) {
                cartCountTotalElement.textContent = data.quantidade;
            }
        }
    } catch (error) {
        console.error('Erro ao atualizar contador:', error);
    }
}

// carrinho.js - modifique estas funções

async function increaseQuantity(event) {
    const cartItem = event.target.closest(".cart-item");
    const productId = cartItem.getAttribute('data-id');
    const quantityInput = cartItem.querySelector(".product-quantity");
    
    try {
        const response = await fetch('/atualizar-quantidade', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                produtoId: productId,
                change: 1
            })
        });
        
        if (response.ok) {
            const data = await response.json();
            quantityInput.value = data.novaQuantidade;
            await loadCartFromServer();
            updateCartSummary();
            updateTotal();
            updateCartCount();
            await atualizarContadorCarrinho();
        } else {
            notify("Erro", "Erro ao atualizar quantidade", "error", "right bottom");
        }
    } catch (error) {
        console.error('Erro ao aumentar quantidade:', error);
        notify("Erro", "Erro ao aumentar quantidade", "error", "right bottom");
    }
}

async function decreaseQuantity(event) {
    const cartItem = event.target.closest(".cart-item");
    const productId = cartItem.getAttribute('data-id');
    const quantityInput = cartItem.querySelector(".product-quantity");
    
    try {
        const response = await fetch('/atualizar-quantidade', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                produtoId: productId,
                change: -1
            })
        });
        
        if (response.ok) {
            const data = await response.json();
            quantityInput.value = data.novaQuantidade;
            await loadCartFromServer();
            updateCartSummary();
            updateTotal();
            updateCartCount();
            await atualizarContadorCarrinho();
        } else {
            notify("Erro", "Erro ao atualizar quantidade", "error", "right bottom");
        }
    } catch (error) {
        console.error('Erro ao diminuir quantidade:', error);
        notify("Erro", "Erro ao diminuir quantidade", "error", "right bottom");
    }
}

// async function removeProduct(event) {
//     const cartItem = event.target.closest(".cart-item");
//     const productId = cartItem.getAttribute('data-id');
    
//     try {
//         const response = await fetch('/excluir-item', {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json',
//             },
//             body: JSON.stringify({ produtoId: productId })
//         });
        
//         if (response.ok) {
//             cartItem.remove();
//             updateTotal();
//             updateCartCount();
//             checkIfCartIsEmpty();
//             await atualizarContadorCarrinho();
//         } else {
//             alert('Erro ao remover produto do carrinho');
//         }
//     } catch (error) {
//         console.error('Erro ao remover produto:', error);
//         alert('Erro ao remover produto do carrinho');
//     }
// }

async function removeProduct(event) {
    const cartItem = event.target.closest(".cart-item");
    const productId = cartItem.getAttribute('data-id');
    
    try {
        const response = await fetch('/excluir-item', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ produtoId: productId })
        });
        
        if (response.ok) {
            
            cartItem.remove();
            
           
            await loadCartFromServer();
            
          
            updateTotal();
            updateCartCount();
            checkIfCartIsEmpty();
            updateCartSummary(); 
            saveCartToLocalStorage();
            
        } else {
            notify("Erro", "Erro ao remover produto do carrinho", "error", "right bottom");
        }
    } catch (error) {
        console.error('Erro ao remover produto:', error);
        notify("Erro", "Erro ao remover produto do carrinho", "error", "right bottom");
    }
}

function updateCartCount() {
    const cartCountElement = document.getElementById("cart-count");
    const cartCountTotalElement = document.querySelector(".cart-countTotal");
    
    
    if (!cartCountElement || !cartCountTotalElement) return;
    
    let cartItems = document.getElementsByClassName("cart-item");
    let totalItems = 0;
    
    if (cartItems.length === 0) {
        cartCountElement.style.display = "none";
    } else {
        for (let i = 0; i < cartItems.length; i++) {
            let quantityInput = cartItems[i].getElementsByClassName("product-quantity")[0];
            if (quantityInput) {
                let quantity = parseInt(quantityInput.value) || 0;
                totalItems += quantity;
            }
        }
        cartCountElement.style.display = "inline-block";
    }
    
    cartCountElement.innerText = totalItems;
    cartCountTotalElement.innerText = totalItems;
}

function checkIfCartIsEmpty() {
    const cartItems = document.getElementsByClassName("cart-item");
    const emptyCartMessage = document.querySelector(".empty-cart-message");
    const emptyCartMessage2 = document.querySelector(".empty-cart-message2");
    const cartContainer = document.querySelector(".cart-itens");

    if (cartItems.length === 0) {
        if (emptyCartMessage) emptyCartMessage.style.display = "block";
        if (emptyCartMessage2) emptyCartMessage2.style.display = "block";
        if (cartContainer) cartContainer.classList.add("empty-cart");
    } else {
        if (emptyCartMessage) emptyCartMessage.style.display = "none";
        if (emptyCartMessage2) emptyCartMessage2.style.display = "none";
        if (cartContainer) cartContainer.classList.remove("empty-cart");
    }
}

// carrinho.js - modifique a função updateTotal
function updateTotal() {
    let totalAmount = 0;
    const cartProducts = document.getElementsByClassName("cart-item");
    
    for (var i = 0; i < cartProducts.length; i++) {
        const priceElement = cartProducts[i].getElementsByClassName("cart-item-price")[0];
        const quantityInput = cartProducts[i].getElementsByClassName("product-quantity")[0];
        
        // Extrai o valor numérico do preço
        const priceText = priceElement.innerText.replace("R$", "").replace(",", ".").trim();
        const productPrice = parseFloat(priceText);
        const productQuantity = parseInt(quantityInput.value) || 1;
        
        totalAmount += productPrice * productQuantity;
    }

    totalAmount = totalAmount.toFixed(2);
    totalAmount = totalAmount.replace(".", ",");
    
    if (document.querySelector(".total strong")) {
        document.querySelector(".total strong").innerText = "R$ " + totalAmount;
    }
    if (document.querySelector("#total-value")) {
        document.querySelector("#total-value").innerText = "R$ " + totalAmount;
    }
}

// carrinho.js - adicione esta função
function setupQuantityInputs() {
    const quantityInputs = document.getElementsByClassName("product-quantity");
    for (var i = 0; i < quantityInputs.length; i++) {
        quantityInputs[i].addEventListener("change", async function(e) {
            const cartItem = e.target.closest(".cart-item");
            const productId = cartItem.getAttribute('data-id');
            const newQuantity = parseInt(e.target.value);
            
            if (newQuantity < 1) {
                e.target.value = 1;
                return;
            }
            
            const oldQuantity = parseInt(e.target.getAttribute('data-old-value') || newQuantity);
            const change = newQuantity - oldQuantity;
            
            if (change !== 0) {
                try {
                    const response = await fetch('/atualizar-quantidade', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ 
                            produtoId: productId,
                            change: change
                        })
                    });
                    
                    if (response.ok) {
                        const data = await response.json();
                        e.target.value = data.novaQuantidade;
                        updateTotal();
                        updateCartCount();
                        await atualizarContadorCarrinho();
                    } else {
                        notify("Erro", "Erro ao atualizar quantidade", "error", "right bottom");
                        e.target.value = oldQuantity;
                    }
                } catch (error) {
                    console.error('Erro ao atualizar quantidade:', error);
                    e.target.value = oldQuantity;
                }
            }
            
            e.target.setAttribute('data-old-value', e.target.value);
        });
    }
}
// Função para mostrar mensagem de produto adicionado
function showAddedMessage(productName, productImage, totalQuantity) {
    const message = document.createElement('section');
   // Configurações padrão para telas maiores
    message.style.position = 'fixed';
    message.style.bottom = '20px';
    message.style.left = '85%';
    message.style.whiteSpace = 'nowrap';
    message.style.transform = 'translateX(-50%)';
    message.style.backgroundColor = '#5AA504';
    message.style.color = 'white';
    message.style.padding = '25px';
    message.style.width = '25%';

    

    message.style.borderRadius = '10px';
    message.style.display = 'flex';
    message.style.alignItems = 'center';
    message.style.justifyContent = 'center';
    message.style.zIndex = '1000';
    message.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.1)';
    message.style.fontSize = '15px';

    // Ajuste para telas menores
    if (window.innerWidth < 768) {
        message.style.left = '50%'; // Centraliza para telas menores
        message.style.width = '90%';
        message.style.padding = '5px';
        message.style.fontSize = '8px';
    }

    // Imagem do produto
    const imgElement = document.createElement('img');
    imgElement.src = productImage;
    imgElement.alt = productName;
    imgElement.style.width = 'auto';
    imgElement.style.height = '50px';
    imgElement.style.objectFit = 'cover';
    imgElement.style.marginRight = '10px';

    // Texto com o nome do produto
    const textElement = document.createElement('span');
    textElement.textContent = `${productName} Adicionado ao carrinho!`;

    // Ícone de verificação 
    const iconElement = document.createElement('i');
    iconElement.classList.add('fas', 'fa-check-circle');
    iconElement.style.fontSize = '16px';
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
        // Remove o listener de redimensionamento quando a mensagem for removida
        window.removeEventListener('resize', adjustMessageLayout);
    }, 3000);
}