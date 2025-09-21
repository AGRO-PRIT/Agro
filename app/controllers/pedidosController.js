// pedidosController.js - VERSÃO COMPLETA E CORRIGIDA
const PedidoModel = require('../models/model-pedido');
const pool = require('../../config/pool-conexoes');

const pedidosController = {
    // Método para todos os pedidos
    listarTodos: async (req, res) => {
        try {
            const clienteId = req.session.usuario.clienteId;
            console.log('Buscando pedidos para cliente:', clienteId);
            
            const pedidos = await PedidoModel.buscarPorCliente(clienteId);
            console.log('Pedidos encontrados:', pedidos.length);
            
            // Buscar itens para cada pedido
            for (let pedido of pedidos) {
                pedido.itens = await PedidoModel.buscarItensPedido(pedido.id);
            }
            
            res.render('pages/Conta-consumidor/Status-pedidos/tudo', {
                usuario: req.session.usuario,
                pedidos: pedidos // ✅ VARIÁVEL pedidos ESTÁ SENDO PASSADA
            });
            
        } catch (error) {
            console.error('Erro ao buscar pedidos:', error);
            res.redirect('/contaConsumidor');
        }
    },

    // Métodos específicos para cada status
    listarAPagar: async (req, res) => {
        try {
            const clienteId = req.session.usuario.clienteId;
            const pedidos = await PedidoModel.buscarPorStatus(clienteId, 1);
            
            for (let pedido of pedidos) {
                pedido.itens = await PedidoModel.buscarItensPedido(pedido.id);
            }
            
            res.render('pages/Conta-consumidor/Status-pedidos/aPagar', {
                usuario: req.session.usuario,
                pedidos: pedidos
            });
        } catch (error) {
            console.error('Erro ao buscar pedidos a pagar:', error);
            res.redirect('/contaConsumidor');
        }
    },

    listarEmAndamento: async (req, res) => {
    try {
        const clienteId = req.session.usuario.clienteId;
        
        // Buscar pedidos com status 5, 6, 7 (Pedido Realizado, Pagamento Confirmado, Em transporte)
        const query = `
            SELECT p.*, s.TituloStatus as Status, s.id as status_id
            FROM Pedidos p
            JOIN Status s ON p.status_id = s.id
            WHERE p.cliente_id = ? AND p.status_id IN (5, 6, 7)
            ORDER BY 
                CASE p.status_id
                    WHEN 5 THEN 1  -- Pedido Realizado
                    WHEN 6 THEN 2  -- Pagamento Confirmado  
                    WHEN 7 THEN 3  -- Em transporte
                END DESC,
                p.data_pedido DESC
        `;
        
        const [pedidos] = await pool.query(query, [clienteId]);
        
        for (let pedido of pedidos) {
            pedido.itens = await PedidoModel.buscarItensPedido(pedido.id);
        }
        
        res.render('pages/Conta-consumidor/Status-pedidos/emAndamento', {
            usuario: req.session.usuario,
            pedidos: pedidos
        });
    } catch (error) {
        console.error('Erro ao buscar pedidos em andamento:', error);
        res.redirect('/contaConsumidor');
    }
},

    listarFinalizado: async (req, res) => {
    try {
        const clienteId = req.session.usuario.clienteId;
        
        // Buscar pedidos com status 3 ou 8 (Finalizado + Pedido Entregue)
        const query = `
            SELECT p.*, s.TituloStatus as Status, s.id as status_id
            FROM Pedidos p
            JOIN Status s ON p.status_id = s.id
            WHERE p.cliente_id = ? AND p.status_id IN (8, 3)
            ORDER BY p.data_pedido DESC
        `;
            const pedidos = await PedidoModel.buscarPorStatus(clienteId, 8, 3);
            
            for (let pedido of pedidos) {
                pedido.itens = await PedidoModel.buscarItensPedido(pedido.id);
            }
            
            res.render('pages/Conta-consumidor/Status-pedidos/finalizado', {
                usuario: req.session.usuario,
                pedidos: pedidos
            });
        } catch (error) {
            console.error('Erro ao buscar pedidos finalizados:', error);
            res.redirect('/contaConsumidor');
        }
    },

    listarCancelado: async (req, res) => {
        try {
            const clienteId = req.session.usuario.clienteId;
            const pedidos = await PedidoModel.buscarPorStatus(clienteId, 4);
            
            for (let pedido of pedidos) {
                pedido.itens = await PedidoModel.buscarItensPedido(pedido.id);
            }
            
            res.render('pages/Conta-consumidor/Status-pedidos/cancelado', {
                usuario: req.session.usuario,
                pedidos: pedidos
            });
        } catch (error) {
            console.error('Erro ao buscar pedidos cancelados:', error);
            res.redirect('/contaConsumidor');
        }
    }
};

module.exports = pedidosController;