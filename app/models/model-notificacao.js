const pool = require('../../config/pool-conexoes');

const NotificacaoModel = {
    // Criar notificação
    criar: async function(dados) {
        try {
            const query = `
                INSERT INTO Notificacoes (usuario_id, tipo, titulo, mensagem, referencia_id, referencia_tipo, lida)
                VALUES (?, ?, ?, ?, ?, ?, 0)
            `;
            const [result] = await pool.query(query, [
                dados.usuario_id,
                dados.tipo,
                dados.titulo,
                dados.mensagem,
                dados.referencia_id || null,
                dados.referencia_tipo || null
            ]);
            return result.insertId;
        } catch (error) {
            console.error('Erro ao criar notificação:', error);
            throw error;
        }
    },

    // Buscar notificações por usuário
    buscarPorUsuario: async (usuarioId, filtros = {}) => {
        try {
            let query = `
                SELECT n.*, 
                       DATE_FORMAT(n.created_at, '%d/%m/%Y') as data_formatada,
                       DATE_FORMAT(n.created_at, '%H:%i') as hora_formatada
                FROM Notificacoes n
                WHERE n.usuario_id = ?
            `;
            let params = [usuarioId];

            // Aplicar filtros
            if (filtros.lida !== undefined) {
                query += ' AND n.lida = ?';
                params.push(filtros.lida);
            }

            if (filtros.tipo) {
                query += ' AND n.tipo = ?';
                params.push(filtros.tipo);
            }

            if (filtros.dataInicio) {
                query += ' AND DATE(n.created_at) >= ?';
                params.push(filtros.dataInicio);
            }

            if (filtros.dataFim) {
                query += ' AND DATE(n.created_at) <= ?';
                params.push(filtros.dataFim);
            }

            // Ordenação
            if (filtros.ordem === 'antigos') {
                query += ' ORDER BY n.created_at ASC';
            } else {
                query += ' ORDER BY n.created_at DESC';
            }

            const [notificacoes] = await pool.query(query, params);
            return notificacoes;
        } catch (error) {
            console.error('Erro ao buscar notificações:', error);
            throw error;
        }
    },

    // Marcar como lida
    marcarComoLida: async (id, usuarioId) => {
        try {
            const query = 'UPDATE Notificacoes SET lida = 1 WHERE id = ? AND usuario_id = ?';
            await pool.query(query, [id, usuarioId]);
        } catch (error) {
            console.error('Erro ao marcar notificação como lida:', error);
            throw error;
        }
    },

    // Marcar como não lida
    marcarComoNaoLida: async (id, usuarioId) => {
        try {
            const query = 'UPDATE Notificacoes SET lida = 0 WHERE id = ? AND usuario_id = ?';
            await pool.query(query, [id, usuarioId]);
        } catch (error) {
            console.error('Erro ao marcar notificação como não lida:', error);
            throw error;
        }
    },

    // Contar não lidas
    contarNaoLidas: async (usuarioId) => {
        try {
            const query = 'SELECT COUNT(*) as total FROM Notificacoes WHERE usuario_id = ? AND lida = 0';
            const [result] = await pool.query(query, [usuarioId]);
            return result[0].total;
        } catch (error) {
            console.error('Erro ao contar notificações não lidas:', error);
            throw error;
        }
    },

    // Criar notificação para consumidor sobre pedido
    criarNotificacaoConsumidor: async function(clienteId, pedidoId, status, produtoNome) {
        const mensagens = {
            1: `Seu pedido #${pedidoId} foi realizado com sucesso!`,
            2: `Pagamento do pedido #${pedidoId} confirmado.`,
            5: `Seu pedido #${pedidoId} está sendo preparado.`,
            6: `Pagamento do produto "${produtoNome}" foi confirmado.`,
            7: `Seu pedido #${pedidoId} está em transporte.`,
            8: `Seu pedido #${pedidoId} foi entregue com sucesso!`,
            4: `Seu pedido #${pedidoId} foi cancelado.`
        };

        return await this.criar({
            usuario_id: clienteId,
            tipo: 'pedido',
            titulo: '',
            mensagem: mensagens[status] || `Status do pedido #${pedidoId} atualizado.`,
            referencia_id: pedidoId,
            referencia_tipo: 'pedido'
        });
    },

    // Criar notificação para vendedor sobre venda
    criarNotificacaoVendedor: async function(vendedorId, pedidoId, status, clienteNome) {
        const mensagens = {
            1: `Novo pedido #${pedidoId} recebido!`,
            2: `Pagamento do pedido #${pedidoId} confirmado.`,
            5: `Pedido #${pedidoId} marcado como preparado.`,
            6: `Pagamento do cliente ${clienteNome} efetuado.`,
            7: `Pedido #${pedidoId} enviado para transporte.`,
            8: `Pedido #${pedidoId} foi entregue ao cliente.`,
            4: `Pedido #${pedidoId} foi cancelado.`
        };

        return await this.criar({
            usuario_id: vendedorId,
            tipo: 'venda',
            titulo: '',
            mensagem: mensagens[status] || `Status da venda #${pedidoId} atualizado.`,
            referencia_id: pedidoId,
            referencia_tipo: 'pedido'
        });
    },

    // Criar notificação para vendedor sobre evento
    criarNotificacaoEvento: async function(vendedorId, eventoId, status, nomeEvento) {
        const mensagens = {
            'pendente': `Seu evento "${nomeEvento}" está aguardando aprovação.`,
            'aprovado': `Seu evento "${nomeEvento}" foi aprovado!`,
            'rejeitado': `Seu evento "${nomeEvento}" foi rejeitado.`,
            'pagamento_pendente': `Pagamento do evento "${nomeEvento}" está pendente.`,
            'pagamento_aprovado': `Pagamento do evento "${nomeEvento}" foi aprovado!`
        };

        return await this.criar({
            usuario_id: vendedorId,
            tipo: 'evento',
            titulo: '',
            mensagem: mensagens[status] || `Status do evento "${nomeEvento}" atualizado.`,
            referencia_id: eventoId,
            referencia_tipo: 'evento'
        });
    }
};

module.exports = NotificacaoModel;