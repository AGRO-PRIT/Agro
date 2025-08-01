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
  }
};

module.exports = PerfilModel;