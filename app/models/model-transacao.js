// models/model-transacao.js
const pool = require("../../config/pool-conexoes");

const TransacaoModel = {
    create: async (transacaoData) => {
        const { 
            pedido_id,
            carrinho_id, 
            status_id, 
            valor_total, 
            mp_payment_id, 
            mp_status, 
            comissao_plataforma 
        } = transacaoData;
        
        const query = `
            INSERT INTO transacoes 
            (pedido_id, carrinho_id, StatusId, ValorTotal, mp_payment_id, mp_status, comissao_plataforma)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        
        await pool.query(query, [
            pedido_id,
            carrinho_id, 
            status_id, 
            valor_total, 
            mp_payment_id, 
            mp_status, 
            comissao_plataforma
        ]);
    }
};

module.exports = TransacaoModel;