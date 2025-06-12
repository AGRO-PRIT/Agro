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

   // Adicionar este método ao model-cliente.js

// Atualizar cliente pelo UsuarioId
atualizar: async (usuarioId, clienteData) => {
    try {
        const { CPF } = clienteData;

        if (!CPF || CPF.length < 11) {
            throw new Error('CPF inválido');
        }

        const query = "UPDATE Cliente SET CPF = ? WHERE UsuarioId = ?";
        const [result] = await pool.query(query, [CPF, usuarioId]);

        if (result.affectedRows === 0) {
            throw new Error('Cliente não encontrado');
        }

        return true;
    } catch (error) {
        console.error("Erro ao atualizar cliente:", error);

        if (error.code === 'ER_DUP_ENTRY') {
            throw new Error('Este CPF já está cadastrado para outro cliente');
        }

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