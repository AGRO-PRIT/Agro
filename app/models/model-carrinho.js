const pool = require('../../config/pool-conexoes');

class CarrinhoModel {


 static async adicionarItem(carrinhoData) {
    const { Produtosid, ClienteId, Quantidade, ValorSubtotal } = carrinhoData;
    
    const query = `
        INSERT INTO carrinhos (Produtosid, ClienteId, Quantidade, ValorSubtotal)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
            Quantidade = Quantidade + VALUES(Quantidade),
            ValorSubtotal = ValorSubtotal + VALUES(ValorSubtotal)
    `;
    
    await pool.query(query, [Produtosid, ClienteId, Quantidade, ValorSubtotal]);
}

    static async buscarPorCliente(ClienteId) {
    const [rows] = await pool.query(`
        SELECT c.*, p.NomeProduto, p.Valor, p.ImgPath, p.VendedorId
        FROM carrinhos c
        JOIN produtos p ON c.Produtosid = p.id
        WHERE c.ClienteId = ?
    `, [ClienteId]);
    
    return rows;
}

    static async removerItem(Produtosid, ClienteId) {
        await pool.query(
            'DELETE FROM carrinhos WHERE Produtosid = ? AND ClienteId = ?',
            [Produtosid, ClienteId]
        );
    }

    static async atualizarQuantidade(Produtosid, ClienteId, Quantidade, ValorSubtotal) {
        await pool.query(`
            UPDATE carrinhos 
            SET Quantidade = ?, ValorSubtotal = ?
            WHERE Produtosid = ? AND ClienteId = ?
        `, [Quantidade, ValorSubtotal, Produtosid, ClienteId]);
    }

    static async limparCarrinho(clienteId) {
    await pool.query(
        'DELETE FROM carrinhos WHERE ClienteId = ?',
        [clienteId]
    );
}
}

module.exports = CarrinhoModel;