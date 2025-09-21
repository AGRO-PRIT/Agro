const pool = require("../../config/pool-conexoes");

const PedidoModel = {
    create: async (pedidoData) => {
        const { cliente_id, logradouroid, valor_total, status_id } = pedidoData;
        
        const query = `
            INSERT INTO Pedidos (cliente_id, logradouroid, valor_total, status_id)
            VALUES (?, ?, ?, ?)
        `;
        
        const [result] = await pool.query(query, [
            cliente_id, logradouroid, valor_total, status_id
        ]);
        
        return result.insertId;
    },

    createItem: async (itemData) => {
        const { pedido_id, produto_id, vendedor_id, quantidade, valor_unitario, valor_total } = itemData;
        
        const query = `
            INSERT INTO Pedido_itens (pedido_id, produto_id, vendedor_id, quantidade, valor_unitario, valor_total)
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        
        await pool.query(query, [
            pedido_id, produto_id, vendedor_id, quantidade, valor_unitario, valor_total
        ]);
    }, 

    buscarPorCliente: async (clienteId) => {
        const query = `
            SELECT p.*, s.TituloStatus as Status
            FROM Pedidos p
            JOIN Status s ON p.status_id = s.id
            WHERE p.cliente_id = ?
            ORDER BY p.data_pedido DESC
        `;
        const [rows] = await pool.query(query, [clienteId]);
        return rows;
    },

    buscarPorStatus: async (clienteId, statusId) => {
        const query = `
            SELECT p.*, s.TituloStatus as Status
            FROM Pedidos p
            JOIN Status s ON p.status_id = s.id
            WHERE p.cliente_id = ? AND p.status_id = ?
            ORDER BY p.data_pedido DESC
        `;
        const [rows] = await pool.query(query, [clienteId, statusId]);
        return rows;
    },

    buscarItensPedido: async (pedidoId) => {
        const query = `
            SELECT pi.*, pr.NomeProduto, pr.ImgPath, v.NomeFantasia as NomeVendedor
            FROM Pedido_itens pi
            JOIN Produtos pr ON pi.produto_id = pr.id
            JOIN Vendedores v ON pi.vendedor_id = v.id
            WHERE pi.pedido_id = ?
        `;
        const [rows] = await pool.query(query, [pedidoId]);
        return rows;
    },

    // Método para mapear nome do status para ID
    mapearStatusParaId: async (statusNome) => {
        const statusMap = {
            'aPagar': 1,
            'emAndamento': 2, 
            'finalizado': 8,
            'cancelado': 4,
            'tudo': null // Retorna todos
        };

        return statusMap[statusNome] || null;
    },
};

module.exports = PedidoModel;