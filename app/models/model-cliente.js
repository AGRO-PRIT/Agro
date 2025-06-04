// models/model-cliente.js
const pool = require("../../config/pool-conexoes");

const ClienteModel = {
  // Buscar vendedor por ID de usuário
  buscarPorUsuarioId: async (usuarioId) => {
    try {
      const query = "SELECT * FROM Cliente WHERE UsuarioId = ?";
      const [rows] = await pool.query(query, [usuarioId]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error("Erro ao buscar Cliente:", error);
      throw error;
    }
  },

  buscarPorCPF: async (cpf) => {
    try {
      const query = "SELECT * FROM Cliente WHERE CPF = ?";
      const [rows] = await pool.query(query, [cpf]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error("Erro ao buscar Cliente por CPF:", error);
      throw error;
    }
  },

  // Criar novo cliente
  create: async (clienteData) => {
    try {
      const { UsuarioId, CPF } = clienteData;

      const query = `
        INSERT INTO Cliente (UsuarioId, CPF)
        VALUES (?, ?)
      `;
      
      const [result] = await pool.query(query, [UsuarioId, CPF]);
      return result.insertId;
    } catch (error) {
      console.error("Erro ao criar cliente:", error);
      throw error;
    }
  }
};

module.exports = ClienteModel;