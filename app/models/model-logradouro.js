const pool = require("../../config/pool-conexoes");

const LogradouroModel = {
  create: async (logradouroData) => {
    try {
      const { Numero, CEP, Complemento, UsuarioId, NomeDestinatario, CelularDestinatario } = logradouroData;
      
      const query = `
        INSERT INTO Logradouro (Numero, CEP, Complemento, UsuarioId, NomeDestinatario, CelularDestinatario) 
        VALUES (?, ?, ?, ?, ?, ?)
      `;
      
      const [result] = await pool.query(query, [Numero, CEP, Complemento, UsuarioId, NomeDestinatario, CelularDestinatario]);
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
  const query = "SELECT * FROM Logradouro WHERE UsuarioId = ?";
  const [rows] = await pool.query(query, [usuarioId]);
  return rows;  // retorna todos
},


  // Atualizar logradouro
  update: async (id, logradouroData) => {
    try {
      const { Numero, CEP, Complemento,  NomeDestinatario, CelularDestinatario } = logradouroData;
      
      const query = `
        UPDATE Logradouro 
        SET Numero = ?, CEP = ?, Complemento = ?, NomeDestinatario = ?, CelularDestinatario = ?
        WHERE id = ?
      `;
      
      const [result] = await pool.query(query, [Numero, CEP, Complemento, NomeDestinatario, CelularDestinatario, id]);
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
  },

  // Adicione estes métodos ao seu model:

// Marcar um endereço como principal
setAsPrincipal: async (id, usuarioId) => {
    try {
        // Iniciar transação (se seu banco suportar)
        await pool.query('START TRANSACTION');
        
        // 1. Desmarcar todos os outros endereços como principal
        await pool.query(
            'UPDATE Logradouro SET is_principal = false WHERE UsuarioId = ? AND is_principal = true',
            [usuarioId]
        );
        
        // 2. Marcar este endereço como principal
        const [result] = await pool.query(
            'UPDATE Logradouro SET is_principal = true WHERE id = ? AND UsuarioId = ?',
            [id, usuarioId]
        );
        
        await pool.query('COMMIT');
        return result.affectedRows > 0;
    } catch (error) {
        await pool.query('ROLLBACK');
        console.error("Erro ao definir endereço principal:", error);
        throw error;
    }
},

// Buscar endereço principal
findPrincipalByUsuarioId: async (usuarioId) => {
    try {
        const query = "SELECT * FROM Logradouro WHERE UsuarioId = ? AND is_principal = true LIMIT 1";
        const [rows] = await pool.query(query, [usuarioId]);
        return rows.length > 0 ? rows[0] : null;
    } catch (error) {
        console.error("Erro ao buscar endereço principal:", error);
        throw error;
    }
}

};

module.exports = LogradouroModel;