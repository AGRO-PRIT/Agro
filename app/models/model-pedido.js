const pool = require("../../config/pool-conexoes");

const PedidoModel = {
    create: async (pedidoData) => {
        const { cliente_id, logradouroid, valor_total, status_id } = pedidoData;
        
        const query = `
            INSERT INTO pedidos (cliente_id, logradouroid, valor_total, status_id)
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
            INSERT INTO pedido_itens (pedido_id, produto_id, vendedor_id, quantidade, valor_unitario, valor_total)
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        
        await pool.query(query, [
            pedido_id, produto_id, vendedor_id, quantidade, valor_unitario, valor_total
        ]);
    }
};

module.exports = PedidoModel;