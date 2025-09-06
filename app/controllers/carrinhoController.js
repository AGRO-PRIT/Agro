// const carrinho = require('../models/model-carrinho');
const pool = require('../../config/pool-conexoes');
const carrinho = require('../utils/carrinhoUtils');
const CarrinhoModel = require('../models/model-carrinho');





const carrinhoController = {



addItem: async (req, res) => {
    try {
        

        const { id, preco } = req.body;
        const clienteId = req.session.usuario.clienteId; 

        console.log("Dados corretos:", { 
            produtoId: id, 
            preco: preco, 
            clienteId: clienteId,
            usuarioId: req.session.usuario.id 
        });

        if (!id || isNaN(preco) || !clienteId) {
            return res.status(400).json({ error: "Dados inválidos" });
        }

        await carrinho.addItem(id, 1, preco, clienteId); 
        await carrinho.atualizarCarrinho(req);
        
        res.json({ success: true });
        
    } catch (error) {
        console.error("Erro completo:", error);
        res.status(500).json({ error: "Erro interno: " + error.message });
    }
},

    removeItem: async (req, res) => {
        try {
            if (!req.session.usuario || !req.session.usuario.isCliente) {
                return res.redirect('/login');
            }

            const id = req.query.id;
            const qtde = parseInt(req.query.qtde) || 1;
            const clienteId = req.session.usuario.id;

            await carrinho.removeItem(id, qtde, clienteId);
            await carrinho.atualizarCarrinho(req);
            
            const caminho = req.get('Referer').split('/')[3] === "" ? 
                '/' : '/' + req.get('Referer').split('/')[3];
                
            res.redirect(caminho);
            
        } catch (error) {
            console.log(error);
            res.redirect('/');
        }
    },

    excluirItem: async (req, res) => {
        try {
            if (!req.session.usuario || !req.session.usuario.isCliente) {
                return res.redirect('/login');
            }

            const id = req.query.id;
            const clienteId = req.session.usuario.id;

            await carrinho.excluirItem(id, clienteId);
            await carrinho.atualizarCarrinho(req);
            
            const caminho = req.get('Referer').split('/')[3] === "" ? 
                '/' : '/' + req.get('Referer').split('/')[3];
                
            res.redirect(caminho);
            
        } catch (error) {
            console.log(error);
            res.redirect('/');
        }
    },

    
getCarrinhoCount: async (req, res) => {
    try {
        if (!req.session.usuario || !req.session.usuario.isCliente) {
            return res.json({ quantidade: 0 });
        }

        const quantidade = await carrinho.getQtdItens(req.session.usuario.clienteId);
        res.json({ quantidade });
    } catch (error) {
        console.log(error);
        res.json({ quantidade: 0 });
    }
},

getCarrinhoItens: async (req, res) => {
    try {
        if (!req.session.usuario || !req.session.usuario.isCliente) {
            return res.json([]);
        }
    
        const clienteId = req.session.usuario.clienteId;
        const itens = await CarrinhoModel.buscarPorCliente(req.session.usuario.clienteId);
        res.json(itens);
        
    } catch (error) {
        console.log(error);
        res.json([]);
    }
},

atualizarQuantidade: async (req, res) => {
    try {
        
        
        if (!req.session.usuario || !req.session.usuario.isCliente) {
            return res.status(401).json({ error: "Não autorizado" });
        }

        const { produtoId, change } = req.body; 
        const clienteId = req.session.usuario.clienteId;

       

        // Busca o item atual no carrinho
        const [item] = await pool.query(
            `SELECT c.Quantidade, p.Valor 
             FROM carrinhos c
             JOIN produtos p ON c.Produtosid = p.id
             WHERE c.Produtosid = ? AND c.ClienteId = ?`,
            [produtoId, clienteId]
        );

        if (item.length === 0) {
            return res.status(404).json({ error: 'Item não encontrado no carrinho' });
        }

        const quantidadeAtual = item[0].Quantidade;
        const precoUnitario = item[0].Valor;
        const novaQuantidade = quantidadeAtual + change;

        
        if (novaQuantidade < 1) {
            return res.json({ success: true, novaQuantidade: 1 }); 
        }

        const novoSubtotal = novaQuantidade * precoUnitario;

        
        await pool.query(
            `UPDATE carrinhos 
             SET Quantidade = ?, 
                 ValorSubtotal = ?
             WHERE Produtosid = ? AND ClienteId = ?`,
            [novaQuantidade, novoSubtotal, produtoId, clienteId]
        );

        
        res.json({ success: true, novaQuantidade: novaQuantidade });
        
    } catch (error) {
        console.error('Erro ao atualizar quantidade:', error);
        res.status(500).json({ error: 'Erro interno' });
    }
},

    listarcarrinho: async (req, res) => {
        try {
            await carrinho.atualizarCarrinho(req);
            
            res.render('pages/carrinho', {
                autenticado: req.session.usuario || null,
                carrinho: req.session.carrinho || [],
                usuario: req.session.usuario || null
            });
            
        } catch (error) {
            console.log(error);
            res.render('pages/carrinho', {
                autenticado: null,
                carrinho: [],
                usuario: null
            });
        }
    }
};

module.exports = carrinhoController;