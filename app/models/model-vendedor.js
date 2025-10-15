// models/model-vendedor.js
const pool = require("../../config/pool-conexoes");

const VendedorModel = {
  // Buscar vendedor por ID de usuário
  buscarPorUsuarioId: async (usuarioId) => {
    try {
      const query = "SELECT * FROM Vendedores WHERE UsuarioId = ?";
      const [rows] = await pool.query(query, [usuarioId]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error("Erro ao buscar vendedor:", error);
      throw error;
    }
  },

  buscarPorCNPJ: async (cnpj) => {
    try {
      
      const query = "SELECT * FROM Vendedores WHERE CNPJ = ?";
      const [rows] = await pool.query(query, [cnpj]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error("Erro ao buscar Vendedor por CNPJ:", error);
      throw error;
    }
  },


  // Adicionar este método ao model-vendedor.js
atualizar: async (usuarioId, vendedorData) => {
    try {
        const { CNPJ } = vendedorData;

        if (!CNPJ || CNPJ.length < 14) {
            throw new Error('CNPJ inválido');
        }

        const query = "UPDATE Vendedores SET CNPJ = ? WHERE UsuarioId = ?";
        const [result] = await pool.query(query, [CNPJ, usuarioId]);

        if (result.affectedRows === 0) {
            throw new Error('Vendedor não encontrado');
        }

        return true;
    } catch (error) {
        console.error("Erro ao atualizar Vendedor:", error);

        if (error.code === 'ER_DUP_ENTRY') {
            throw new Error('Este CNPJ já está cadastrado para outro Vendedor');
        }

        throw error;
    }
},


  // Buscar vendedor por ID
  buscarPorId: async (id) => {
    try {
      const query = "SELECT * FROM Vendedores WHERE id = ?";
      const [rows] = await pool.query(query, [id]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error("Erro ao buscar vendedor por ID:", error);
      throw error;
    }
  },

  // Buscar estatísticas do vendedor
  buscarEstatisticas: async (vendedorId) => {
    try {
      const query = `
        SELECT
          COUNT(p.id) as totalProdutos,
          SUM(CASE WHEN p.Ativo = 1 THEN 1 ELSE 0 END) as produtosAtivos,
          COALESCE(SUM(pi.quantidade), 0) as totalVendas,
          COALESCE(SUM(pi.valor_total), 0) as valorTotalVendas
        FROM Vendedores v
        LEFT JOIN Produtos p ON v.id = p.VendedorId
        LEFT JOIN Pedido_itens pi ON p.id = pi.produto_id
        LEFT JOIN Pedidos ped ON pi.pedido_id = ped.id AND ped.status_id IN (3, 8)
        WHERE v.id = ?
        GROUP BY v.id
      `;

      const [rows] = await pool.query(query, [vendedorId]);
      return rows.length > 0 ? rows[0] : {
        totalProdutos: 0,
        produtosAtivos: 0,
        totalVendas: 0,
        valorTotalVendas: 0
      };
    } catch (error) {
      console.error("Erro ao buscar estatísticas do vendedor:", error);
      throw error;
    }
  },

  // Criar novo vendedor
  create: async (vendedorData) => {
    try {
      const { UsuarioId, CNPJ } = vendedorData;

      const query = `
        INSERT INTO Vendedores (UsuarioId, CNPJ)
        VALUES (?, ?)
      `;

      const [result] = await pool.query(query, [UsuarioId, CNPJ]);
      return result.insertId;
    } catch (error) {
      console.error("Erro ao criar vendedor:", error);
      throw error;
    }
  },

  // Remover vendedor por UsuarioId
  remover: async (usuarioId) => {
    try {
      const query = "DELETE FROM Vendedores WHERE UsuarioId = ?";
      const [result] = await pool.query(query, [usuarioId]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error("Erro ao remover vendedor:", error);
      throw error;
    }
  },

  // Buscar top 3 vendedores com melhores notas
  buscarTop3Vendedores: async () => {
    try {
      const query = `
        SELECT 
          v.id,
          v.NomeFantasia,
          v.RazaoSocial,
          u.NomeCompleto,
          p.ImgPathPerfil,
          COALESCE(AVG(a.Nota), 5.0) as MediaAvaliacoes,
          COUNT(a.id) as TotalAvaliacoes
        FROM Vendedores v
        JOIN Usuarios u ON v.UsuarioId = u.id
        LEFT JOIN Perfil p ON u.id = p.UsuarioId
        LEFT JOIN Avaliacoes a ON v.id = a.VendedorId
        WHERE u.Ativo = 1
        GROUP BY v.id, v.NomeFantasia, v.RazaoSocial, u.NomeCompleto, p.ImgPathPerfil
        ORDER BY TotalAvaliacoes DESC, MediaAvaliacoes DESC
        LIMIT 3
      `;
      
      const [rows] = await pool.query(query);
      return rows;
    } catch (error) {
      console.error("Erro ao buscar top 3 vendedores:", error);
      throw error;
    }
  }
};

module.exports = VendedorModel;