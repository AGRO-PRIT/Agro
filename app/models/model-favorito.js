const pool = require("../../config/pool-conexoes");

const FavoritoModel = {
  // Adicionar evento aos favoritos
  adicionarFavorito: async (usuarioId, eventoId) => {
    try {
      const query = `
        INSERT INTO Favoritoseventos (usuarioId, eventoId)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE created_at = CURRENT_TIMESTAMP
      `;
      const [result] = await pool.query(query, [usuarioId, eventoId]);
      return result.insertId || result.affectedRows > 0;
    } catch (error) {
      console.error("Erro ao adicionar favorito:", error);
      throw error;
    }
  },

  // Remover evento dos favoritos
  removerFavorito: async (usuarioId, eventoId) => {
    try {
      const query = `
        DELETE FROM Favoritoseventos
        WHERE usuarioId = ? AND eventoId = ?
      `;
      const [result] = await pool.query(query, [usuarioId, eventoId]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error("Erro ao remover favorito:", error);
      throw error;
    }
  },

  // Verificar se evento está favoritado
  verificarFavorito: async (usuarioId, eventoId) => {
    try {
      const query = `
        SELECT id FROM Favoritoseventos
        WHERE usuarioId = ? AND eventoId = ?
      `;
      const [rows] = await pool.query(query, [usuarioId, eventoId]);
      return rows.length > 0;
    } catch (error) {
      console.error("Erro ao verificar favorito:", error);
      throw error;
    }
  },

  // Listar eventos favoritos do usuário
  listarFavoritos: async (usuarioId) => {
    try {
      const query = `
        SELECT e.*, f.created_at as data_favorito, u.NomeCompleto
        FROM Favoritoseventos f
        JOIN Eventos e ON f.eventoId = e.id
        JOIN Usuarios u ON e.UsuarioId = u.id
        WHERE f.usuarioId = ? AND e.status = 'aprovado_pago'
        AND (e.data_fim_anuncio IS NULL OR e.data_fim_anuncio > NOW())
        ORDER BY f.created_at DESC
      `;
      const [rows] = await pool.query(query, [usuarioId]);
      return rows;
    } catch (error) {
      console.error("Erro ao listar favoritos:", error);
      throw error;
    }
  }
};

module.exports = FavoritoModel;