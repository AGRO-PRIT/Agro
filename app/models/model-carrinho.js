const pool = require('../../config/pool-conexoes');

class CarrinhoModel {


 static async adicionarItem(carrinhoData) {
    const { Produtosid, ClienteId, Quantidade, ValorSubtotal } = carrinhoData;
    
    const query = `
        INSERT INTO Carrinhos (Produtosid, ClienteId, Quantidade, ValorSubtotal)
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
        FROM Carrinhos c
        JOIN Produtos p ON c.Produtosid = p.id
        WHERE c.ClienteId = ?
    `, [ClienteId]);
    
    return rows;
}

    static async removerItem(Produtosid, ClienteId) {
        await pool.query(
            'DELETE FROM Carrinhos WHERE Produtosid = ? AND ClienteId = ?',
            [Produtosid, ClienteId]
        );
    }

    static async atualizarQuantidade(Produtosid, ClienteId, Quantidade, ValorSubtotal) {
        await pool.query(`
            UPDATE Carrinhos 
            SET Quantidade = ?, ValorSubtotal = ?
            WHERE Produtosid = ? AND ClienteId = ?
        `, [Quantidade, ValorSubtotal, Produtosid, ClienteId]);
    }

    static async limparCarrinho(clienteId) {
        try {
            const [result] = await pool.query(
                'DELETE FROM Carrinhos WHERE ClienteId = ?',
                [clienteId]
            );
            console.log(`Carrinho limpo para cliente ${clienteId}. Linhas afetadas: ${result.affectedRows}`);
            return result.affectedRows;
        } catch (error) {
            console.error('Erro ao limpar carrinho:', error);
            throw error;
        }
    }
    
    static async verificarCarrinhoVazio(clienteId) {
        const [rows] = await pool.query(
            'SELECT COUNT(*) as total FROM Carrinhos WHERE ClienteId = ?',
            [clienteId]
        );
        return rows[0].total === 0;
    }
}

module.exports = CarrinhoModel;