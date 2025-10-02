const pool = require("../../config/pool-conexoes");

const EventoModel = {
  // Buscar evento por ID
  buscarPorId: async (id) => {
    try {
      const query = `
        SELECT e.*, u.NomeCompleto, u.Email
        FROM Eventos e
        JOIN Usuarios u ON e.UsuarioId = u.id
        WHERE e.id = ?
      `;
      const [rows] = await pool.query(query, [id]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error("Erro ao buscar evento por ID:", error);
      throw error;
    }
  },

  // Buscar eventos por usuário (vendedor)
  buscarPorUsuario: async (usuarioId) => {
    try {
      const query = `
        SELECT e.*
        FROM Eventos e
        WHERE e.UsuarioId = ?
        ORDER BY e.data_submissao DESC
      `;
      const [rows] = await pool.query(query, [usuarioId]);
      return rows;
    } catch (error) {
      console.error("Erro ao buscar eventos por usuário:", error);
      throw error;
    }
  },

  // Criar evento
  criar: async (eventoData) => {
    try {
      const { UsuarioId, DescricaoEvento, LinkEventi, ValorEvento, NomeEvento, data_evento, hora_evento, local } = eventoData;

      const query = `
        INSERT INTO Eventos
        (UsuarioId, DescricaoEvento, LinkEventi, ValorEvento, NomeEvento, data_evento, hora_evento, local)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const [result] = await pool.query(query, [
        UsuarioId,
        DescricaoEvento,
        LinkEventi,
        ValorEvento,
        NomeEvento,
        data_evento,
        hora_evento,
        local
      ]);

      return result.insertId;
    } catch (error) {
      console.error("Erro ao criar evento:", error);
      throw error;
    }
  },

  // Listar eventos pendentes para admin
  listarPendentes: async () => {
    try {
      const query = `
        SELECT e.*, u.NomeCompleto, u.Email
        FROM Eventos e
        JOIN Usuarios u ON e.UsuarioId = u.id
        WHERE e.status = 'pendente'
        ORDER BY e.data_submissao ASC
      `;
      const [rows] = await pool.query(query);
      return rows;
    } catch (error) {
      console.error("Erro ao listar eventos pendentes:", error);
      throw error;
    }
  },

  // Aprovar evento
  aprovar: async (id) => {
    try {
      const query = `
        UPDATE Eventos
        SET status = 'aprovado', data_aprovacao = NOW()
        WHERE id = ?
      `;
      const [result] = await pool.query(query, [id]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error("Erro ao aprovar evento:", error);
      throw error;
    }
  },

  // Rejeitar evento
  rejeitar: async (id, justificativa) => {
    try {
      const query = `
        UPDATE Eventos
        SET status = 'rejeitado', justificativa_rejeicao = ?, data_aprovacao = NOW()
        WHERE id = ?
      `;
      const [result] = await pool.query(query, [justificativa, id]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error("Erro ao rejeitar evento:", error);
      throw error;
    }
  },



  // Listar eventos aprovados para exibição pública
  listarAprovados: async () => {
    try {
      const query = `
        SELECT e.*, u.NomeCompleto
        FROM Eventos e
        JOIN Usuarios u ON e.UsuarioId = u.id
        WHERE e.status = 'aprovado'
        ORDER BY e.data_aprovacao DESC
      `;
      const [rows] = await pool.query(query);
      return rows;
    } catch (error) {
      console.error("Erro ao listar eventos aprovados:", error);
      throw error;
    }
  },


};

module.exports = EventoModel;
