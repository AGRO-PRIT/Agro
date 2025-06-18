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