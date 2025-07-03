const pool = require("../../config/pool-conexoes");

const LogradouroModel = {
  create: async (logradouroData) => {
    try {
      const { Numero, CEP, Complemento } = logradouroData;
      
      const query = `
        INSERT INTO Logradouro (Numero, CEP, Complemento) 
        VALUES (?, ?, ?)
      `;
      
      const [result] = await pool.query(query, [Numero, CEP, Complemento]);
      return result.insertId;
    } catch (error) {
      console.error("Erro ao criar logradouro:", error);
      throw error;
    }
  },

  findById: async (id) => {
    try {
      const query = "SELECT * FROM Logradouro WHERE id = ?";
      const [rows] = await pool.query(query, [id]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error("Erro ao buscar logradouro por ID:", error);
      throw error;
    }
  },

  findByUsuarioId: async (usuarioId) => {
    try {
      const query = `
        SELECT l.* FROM Logradouro l
        JOIN Usuarios u ON u.LogradouroId = l.id
        WHERE u.id = ?
      `;
      const [rows] = await pool.query(query, [usuarioId]);
      return rows;
    } catch (error) {
      console.error("Erro ao buscar logradouros do usuário:", error);
      throw error;
    }
  },

  // Atualizar logradouro
  update: async (id, logradouroData) => {
    try {
      const { Numero, CEP, Complemento } = logradouroData;
      
      const query = `
        UPDATE Logradouro 
        SET Numero = ?, CEP = ?, Complemento = ?
        WHERE id = ?
      `;
      
      const [result] = await pool.query(query, [Numero, CEP, Complemento, id]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error("Erro ao atualizar logradouro:", error);
      throw error;
    }
  },

  // Excluir logradouro
  delete: async (id) => {
    try {
      const query = "DELETE FROM Logradouro WHERE id = ?";
      const [result] = await pool.query(query, [id]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error("Erro ao excluir logradouro:", error);
      throw error;
    }
  }
};

module.exports = LogradouroModel;