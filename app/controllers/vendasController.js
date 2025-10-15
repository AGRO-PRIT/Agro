// controllers/vendasController.js
const PedidoModel = require('../models/model-pedido');
const NotificacaoModel = require('../models/model-notificacao');
const pool = require('../../config/pool-conexoes');

// MAPEAMENTO DOS NOMES DAS VIEWS - ADICIONE ESTA CONSTANTE
const viewMap = {
    'preparar': 'vendas',
    'enviar': 'enviar', 
    'emtransito': 'emtransito',
    'concluido': 'concluido'
};

const vendasController = {
    // Listar pedidos por status para o vendedor
    listarPorStatus: async (req, res, status) => {
        try {
            const vendedorId = req.session.usuario.vendedorId;
            
            // Mapear status para IDs
            const statusMap = {
                'preparar': 6,      
                'enviar': 9,        
                'emtransito': 7,    
                'concluido': 8   
            };
            
            const statusId = statusMap[status] || 5;
            
            // Buscar pedidos do vendedor com status específico
            const query = `
                SELECT 
                    p.*, 
                    s.TituloStatus as Status,
                    c.NomeCompleto as NomeCliente,
                    c.Email as EmailCliente,
                    pi.*,
                    pr.NomeProduto,
                    pr.ImgPath
                FROM Pedidos p
                JOIN Status s ON p.status_id = s.id
                JOIN Pedido_itens pi ON p.id = pi.pedido_id
                JOIN Produtos pr ON pi.produto_id = pr.id
                JOIN Cliente cl ON p.cliente_id = cl.id
                JOIN Usuarios c ON cl.UsuarioId = c.id
                WHERE pi.vendedor_id = ? AND p.status_id = ?
                ORDER BY p.data_pedido DESC
            `;
            
            const [pedidos] = await pool.query(query, [vendedorId, statusId]);
            
            // Agrupar itens por pedido
            const pedidosAgrupados = {};
            pedidos.forEach(pedido => {
                if (!pedidosAgrupados[pedido.pedido_id]) {
                    pedidosAgrupados[pedido.pedido_id] = {
                        id: pedido.pedido_id,
                        data_pedido: pedido.data_pedido,
                        valor_total: pedido.valor_total,
                        status: pedido.Status,
                        cliente: {
                            nome: pedido.NomeCliente,
                            email: pedido.EmailCliente
                        },
                        itens: []
                    };
                }
                
                pedidosAgrupados[pedido.pedido_id].itens.push({
                    produto_id: pedido.produto_id,
                    nome: pedido.NomeProduto,
                    imagem: pedido.ImgPath,
                    quantidade: pedido.quantidade,
                    valor_unitario: pedido.valor_unitario,
                    valor_total: pedido.valor_total
                });
            });
            
            // LINHA CORRIGIDA - USANDO O MAPEAMENTO
            res.render(`pages/Conta-vendedor/Status-vendas/${viewMap[status]}`, {
                usuario: req.session.usuario,
                pedidos: Object.values(pedidosAgrupados),
                statusAtual: status
            });
            
        } catch (error) {
            console.error('Erro ao buscar pedidos do vendedor:', error);
            res.redirect('/contaVendedor');
        }
    },

    // Funções específicas para cada status
    listarPreparar: async (req, res) => {
        await vendasController.listarPorStatus(req, res, 'preparar');
    },

    listarEnviar: async (req, res) => {
        await vendasController.listarPorStatus(req, res, 'enviar');
    },

    listarEmTransito: async (req, res) => {
        await vendasController.listarPorStatus(req, res, 'emtransito');
    },

    listarConcluido: async (req, res) => {
        await vendasController.listarPorStatus(req, res, 'concluido');
    },

    // ... mantenha o resto das funções (atualizarStatus, contadorPedidos)
    atualizarStatus: async (req, res) => {
        try {
            const { pedidoId } = req.params;
            const { novoStatus } = req.body;
            const vendedorId = req.session.usuario.vendedorId;
            
            // Verificar se o pedido pertence ao vendedor
            const [verificacao] = await pool.query(
                'SELECT * FROM Pedido_itens WHERE pedido_id = ? AND vendedor_id = ?',
                [pedidoId, vendedorId]
            );
            
            if (verificacao.length === 0) {
                return res.status(403).json({ 
                    success: false, 
                    message: 'Pedido não encontrado ou não pertence a este vendedor' 
                });
            }
            
            // Mapear ação para novo status
            const statusMap = {
                'preparar': 6,      
                'enviar': 9,        
                'emtransito': 7,    
                'concluido': 8   
            };
            
            const novoStatusId = statusMap[novoStatus];
            
            if (!novoStatusId) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Status inválido' 
                });
            }
            
            // Atualizar status do pedido
            await pool.query(
                'UPDATE Pedidos SET status_id = ? WHERE id = ?',
                [novoStatusId, pedidoId]
            );
            
            // Buscar dados do pedido para notificação
            const [pedidoInfo] = await pool.query(`
                SELECT p.*, c.UsuarioId as cliente_usuario_id, u.NomeCompleto as cliente_nome
                FROM Pedidos p
                JOIN Cliente cl ON p.cliente_id = cl.id
                JOIN Usuarios u ON cl.UsuarioId = u.id
                WHERE p.id = ?
            `, [pedidoId]);
            
            if (pedidoInfo.length > 0) {
                const pedido = pedidoInfo[0];
                
                // Criar notificação para o consumidor
                await NotificacaoModel.criarNotificacaoConsumidor(
                    pedido.cliente_usuario_id,
                    pedidoId,
                    novoStatusId,
                    'produto'
                );
                
                // Criar notificação para o vendedor
                await NotificacaoModel.criarNotificacaoVendedor(
                    req.session.usuario.id,
                    pedidoId,
                    novoStatusId,
                    pedido.cliente_nome
                );
            }
            
            res.json({ 
                success: true, 
                message: `Status atualizado para ${novoStatus}` 
            });
            
        } catch (error) {
            console.error('Erro ao atualizar status:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Erro interno do servidor' 
            });
        }
    },

    contadorPedidos: async (req, res) => {
        try {
            const vendedorId = req.session.usuario.vendedorId;
            
            const query = `
                SELECT 
                    p.status_id,
                    s.TituloStatus,
                    COUNT(DISTINCT p.id) as total
                FROM Pedidos p
                JOIN Status s ON p.status_id = s.id
                JOIN Pedido_itens pi ON p.id = pi.pedido_id
                WHERE pi.vendedor_id = ?
                GROUP BY p.status_id, s.TituloStatus
            `;
            
            const [contadores] = await pool.query(query, [vendedorId]);
            
            // Formatar para o frontend
             const contagem = {
            preparar: contadores.find(c => c.status_id === 6)?.total || 0,    // Pagamento Confirmado
            enviar: contadores.find(c => c.status_id === 9)?.total || 0,      // Preparado
            emtransito: contadores.find(c => c.status_id === 7)?.total || 0,  // Em transporte
            concluido: contadores.find(c => c.status_id === 8)?.total || 0    // Pedido Entregue
        };
            
            res.json(contagem);
            
        } catch (error) {
            console.error('Erro ao contar pedidos:', error);
            res.json({
                preparar: 0,
                enviar: 0,
                emtransito: 0,
                concluido: 0
            });
        }
    }
};

module.exports = vendasController;