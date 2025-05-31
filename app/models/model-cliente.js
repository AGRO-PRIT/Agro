// models/model-cliente.js
const pool = require("../../config/pool-conexoes");

const ClienteModel  = {
  // Buscar vendedor por ID de usuário
  buscarPorUsuarioId: async (usuarioId) => {
    try {
      const query = "SELECT * FROM Clientes WHERE UsuarioId = ?";
      const [rows] = await pool.query(query, [usuarioId]);
      return rows[0] || null;
    } catch (error) {
      console.error("Erro ao buscar Cliente:", error);
      throw error;
    }
  },


  verificarCPFExistente: async (cpf) => {
    try {
      const query = "SELECT 1 FROM Clientes WHERE CPF = ? LIMIT 1";
      const [rows] = await pool.query(query, [cpf]);
      return rows.length > 0;
    } catch (error) {
      console.error("Erro ao verificar CPF:", error);
      throw error;
    }
  },

  // Criar novo vendedor
  criar: async ({ UsuarioId, CPF }) => {
    try {
      if (!UsuarioId || !CPF) {
        throw new Error("UsuárioId e CPF são obrigatórios");
      }

      const query = `
        INSERT INTO Clientes (UsuarioId, CPF)
        VALUES (?, ?)
      `;
      const [result] = await pool.query(query, [UsuarioId, CPF]);
      return result.insertId;
    } catch (error) {
      console.error("Erro ao criar cliente:", error);
      throw error;
    }
  },


  atualizarDados: async (usuarioId, { CPF }) => {
    try {
      const query = "UPDATE Clientes SET CPF = ? WHERE UsuarioId = ?";
      const [result] = await pool.query(query, [CPF, usuarioId]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error("Erro ao atualizar cliente:", error);
      throw error;
    }
  }
};


module.exports = ClienteModel;