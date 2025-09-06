const CarrinhoModel = require('../models/model-carrinho');

const carrinho = {
    itensCarrinho: [],

    async addItem(coditem, qtde, preco, clienteId) {
        try {
            // Calcular subtotal
            const ValorSubtotal = qtde * preco;
            
            // Salvar no banco
            await CarrinhoModel.adicionarItem({
                Produtosid: coditem,
                ClienteId: clienteId,
                Quantidade: qtde,
                ValorSubtotal: ValorSubtotal
            });
            
        } catch (error) {
            console.error('Erro ao adicionar item:', error);
            throw error;
        }
    },

    async removeItem(coditem, qtde, clienteId) {
        try {
            // Buscar item atual
            const itens = await CarrinhoModel.buscarPorCliente(clienteId);
            const item = itens.find(i => i.Produtosid == coditem);
            
            if (item) {
                const novaQuantidade = item.Quantidade - qtde;
                
                if (novaQuantidade <= 0) {
                    // Remover completamente
                    await CarrinhoModel.removerItem(coditem, clienteId);
                } else {
                    // Atualizar quantidade
                    const novoSubtotal = novaQuantidade * (item.ValorSubtotal / item.Quantidade);
                    await CarrinhoModel.atualizarQuantidade(
                        coditem, clienteId, novaQuantidade, novoSubtotal
                    );
                }
            }
        } catch (error) {
            console.error('Erro ao remover item:', error);
            throw error;
        }
    },

    async excluirItem(coditem, clienteId) {
        try {
            await CarrinhoModel.removerItem(coditem, clienteId);
        } catch (error) {
            console.error('Erro ao excluir item:', error);
            throw error;
        }
    },

    async atualizarCarrinho(req) {
        try {
            if (req.session.usuario && req.session.usuario.isCliente) {
                const itens = await CarrinhoModel.buscarPorCliente(req.session.usuario.id);
                req.session.carrinho = itens;
            }
        } catch (error) {
            console.error('Erro ao atualizar carrinho:', error);
        }
    },

    // No método getQtdItens:
async getQtdItens(clienteId) {
    try {
        const itens = await CarrinhoModel.buscarPorCliente(clienteId);
        return itens.reduce((total, item) => total + item.Quantidade, 0);
    } catch (error) {
        console.error('Erro ao buscar quantidade:', error);
        return 0;
    }
}
};

module.exports = carrinho;