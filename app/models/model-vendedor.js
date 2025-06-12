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
atualizar: async (id, vendedorData) => {
    try {
        const { CNPJ, RazaoSocial, NomeFantasia } = vendedorData;
        const query = `
            UPDATE Vendedores 
            SET CNPJ = ?, RazaoSocial = ?, NomeFantasia = ? 
            WHERE id = ?
        `;
        const [result] = await pool.query(query, [CNPJ, RazaoSocial, NomeFantasia, id]);
        return result.affectedRows > 0;
    } catch (error) {
        console.error("Erro ao atualizar vendedor:", error);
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
  }
};

module.exports = VendedorModel;