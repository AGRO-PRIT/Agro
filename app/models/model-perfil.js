const pool = require("../../config/pool-conexoes");

const PerfilModel = {
  buscarPorUsuarioId: async (usuarioId) => {
    try {
      const query = "SELECT * FROM Perfil WHERE UsuarioId = ?";
      const [rows] = await pool.query(query, [usuarioId]);
      return rows[0] || null;
    } catch (error) {
      console.error("Erro ao buscar perfil:", error);
      throw error;
    }
  },

  

  criarOuAtualizar: async (perfilData) => {
    try {
      const { UsuarioId, NomeUsuario, Descricao, ImgPerfil, ImgPathPerfil } = perfilData;
      
      const perfilExistente = await PerfilModel.buscarPorUsuarioId(UsuarioId);
      
      if (perfilExistente) {
        // Atualiza
        const query = `
          UPDATE Perfil 
          SET NomeUsuario = ?, Descricao = ?, ImgPerfil = ?, ImgPathPerfil = ?
          WHERE UsuarioId = ?
        `;
        await pool.query(query, [
          NomeUsuario, 
          Descricao,
          ImgPerfil,
          ImgPathPerfil,
          UsuarioId
        ]);
      } else {
        // Cria novo
        const query = `
          INSERT INTO Perfil 
          (UsuarioId, NomeUsuario, Descricao, ImgPerfil, ImgPathPerfil)
          VALUES (?, ?, ?, ?, ?)
        `;
        await pool.query(query, [
          UsuarioId, 
          NomeUsuario || null, 
          Descricao || null,
          ImgPerfil || null,
          ImgPathPerfil || null
        ]);
      }
      
      return true;
    } catch (error) {
      console.error("Erro ao salvar perfil:", error);
      throw error;
    }
  },

buscarProdutosComprados: async (clienteId) => {
    const query = `
        SELECT DISTINCT 
            p.id,
            p.NomeProduto,
            p.ImgPath,
            p.Valor,
            v.NomeFantasia as NomeVendedor,
            v.id as VendedorId,
            COUNT(pi.id) as vezes_comprado,
            MAX(ped.data_pedido) as ultima_compra,
            ped.status_id as status_pedido,
            s.TituloStatus as status_nome
        FROM Pedido_itens pi
        JOIN Pedidos ped ON pi.pedido_id = ped.id
        JOIN Produtos p ON pi.produto_id = p.id
        JOIN Vendedores v ON p.VendedorId = v.id
        JOIN Status s ON ped.status_id = s.id
        WHERE ped.cliente_id = ? 
        AND ped.status_id IN (2, 3, 5, 6, 7, 8)  -- ✅ Inclui em andamento + finalizados
        GROUP BY p.id, p.NomeProduto, p.ImgPath, p.Valor, v.NomeFantasia, v.id, ped.status_id, s.TituloStatus
        ORDER BY ultima_compra DESC
        LIMIT 16
    `;
    
    const [rows] = await pool.query(query, [clienteId]);
    return rows;
},

    // ✅ MÉTODO NOVO: Buscar total de compras
   // model-perfil.js - Atualize também este método:
buscarTotalCompras: async (clienteId) => {
    const query = `
        SELECT 
            COUNT(DISTINCT p.id) as total_produtos,
            COUNT(pi.id) as total_itens,
            SUM(pi.valor_total) as valor_total_gasto,
            SUM(CASE WHEN ped.status_id IN (3, 8) THEN 1 ELSE 0 END) as pedidos_finalizados,
            SUM(CASE WHEN ped.status_id IN (2, 5, 6, 7) THEN 1 ELSE 0 END) as pedidos_andamento
        FROM Pedido_itens pi
        JOIN Pedidos ped ON pi.pedido_id = ped.id
        JOIN Produtos p ON pi.produto_id = p.id
        WHERE ped.cliente_id = ? 
        AND ped.status_id IN (2, 3, 5, 6, 7, 8)
    `;
    
    const [rows] = await pool.query(query, [clienteId]);
    return rows[0];
}
};

module.exports = PerfilModel;