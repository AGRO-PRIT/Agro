// models/model-vendedor.js
const pool = require("../../config/pool-conexoes");

const VendedorModel = {
  // Buscar vendedor por ID de usuário
  buscarPorUsuarioId: async (usuarioId) => {
    try {
      const query = "SELECT * FROM Vendedores WHERE UsuarioId = ?";
      const [rows] = await pool.query(query, [usuarioId]);
      return rows[0] || null;
    } catch (error) {
      console.error("Erro ao buscar vendedor:", error);
      throw error;
    }
  },


  verificarCNPJExistente: async (cnpj) => {
    try {
      const query = "SELECT id FROM Vendedores WHERE CNPJ = ? LIMIT 1";
      const [rows] = await pool.query(query, [cnpj]);
      return rows.length > 0;
    } catch (error) {
      console.error("Erro ao verificar CNPJ:", error);
      throw error;
    }
  },

  // Criar novo vendedor
  criar: async ({ UsuarioId, CNPJ }) => {
    try {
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

 atualizarDados: async (usuarioId, { CNPJ }) => {
    try {
      const query = "UPDATE Vendedores SET CNPJ = ? WHERE UsuarioId = ?";
      const [result] = await pool.query(query, [CNPJ, usuarioId]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error("Erro ao atualizar vendedor:", error);
      throw error;
    }
  }
};

module.exports = VendedorModel;