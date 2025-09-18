// pedidosController.js - COMPLETO
const PedidoModel = require('../models/model-pedido');

const pedidosController = {
    // Método para todos os pedidos
    listarTodos: async (req, res) => {
        try {
            const clienteId = req.session.usuario.clienteId;
            const pedidos = await PedidoModel.buscarPorCliente(clienteId);
            
            // Buscar itens para cada pedido
            for (let pedido of pedidos) {
                pedido.itens = await PedidoModel.buscarItensPedido(pedido.id);
            }
            
            res.render('pages/Conta-consumidor/Status-pedidos/tudo', {
                usuario: req.session.usuario,
                pedidos: pedidos
            });
        } catch (error) {
            console.error('Erro ao buscar pedidos:', error);
            res.redirect('/contaConsumidor');
        }
    },

    // Método para pedidos por status
    listarPorStatus: async (req, res, status) => {
        try {
            const clienteId = req.session.usuario.clienteId;
            
            // Mapear status para IDs
            const statusId = await PedidoModel.mapearStatusParaId(status);
            
            let pedidos;
            if (statusId) {
                pedidos = await PedidoModel.buscarPorStatus(clienteId, statusId);
            } else {
                pedidos = await PedidoModel.buscarPorCliente(clienteId);
            }
            
            // Buscar itens para cada pedido
            for (let pedido of pedidos) {
                pedido.itens = await PedidoModel.buscarItensPedido(pedido.id);
            }
            
            res.render(`pages/Conta-consumidor/Status-pedidos/${status}`, {
                usuario: req.session.usuario,
                pedidos: pedidos
            });
        } catch (error) {
            console.error('Erro ao buscar pedidos por status:', error);
            res.redirect('/contaConsumidor');
        }
    }
};

module.exports = pedidosController;