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
      const { UsuarioId, DescricaoEvento, LinkEvento, ValorEvento, NomeEvento, data_evento, hora_evento, local, dias_anuncio, valor_publicidade } = eventoData;

      const query = `
        INSERT INTO Eventos
        (UsuarioId, DescricaoEvento, LinkEvento, ValorEvento, NomeEvento, data_evento, hora_evento, local, dias_anuncio, valor_publicidade)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const [result] = await pool.query(query, [
        UsuarioId,
        DescricaoEvento,
        LinkEvento,
        ValorEvento,
        NomeEvento,
        data_evento,
        hora_evento,
        local,
        dias_anuncio,
        valor_publicidade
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
        SET status = 'aprovado_pendente_pagamento', data_aprovacao = NOW()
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
        WHERE e.status = 'aprovado_pago' 
        AND (e.data_fim_anuncio IS NULL OR e.data_fim_anuncio > NOW())
        ORDER BY e.data_aprovacao DESC
      `;
      const [rows] = await pool.query(query);
      return rows;
    } catch (error) {
      console.error("Erro ao listar eventos aprovados:", error);
      throw error;
    }
  },

  // Atualizar status de pagamento do evento
  atualizarStatusPagamento: async (id, statusPago) => {
    try {
      const dataInicio = new Date();
      const [eventoRows] = await pool.query('SELECT dias_anuncio FROM Eventos WHERE id = ?', [id]);
      const evento = eventoRows[0];
      const dataFim = new Date(dataInicio.getTime() + (evento.dias_anuncio * 24 * 60 * 60 * 1000));

      const query = `
        UPDATE Eventos
        SET status = 'aprovado_pago', data_inicio_anuncio = ?, data_fim_anuncio = ?
        WHERE id = ?
      `;

      const [result] = await pool.query(query, [dataInicio, dataFim, id]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error("Erro ao atualizar status de pagamento:", error);
      throw error;
    }
  },

  // Buscar eventos aprovados aguardando pagamento
  listarAprovadosAguardandoPagamento: async (usuarioId) => {
    try {
      const query = `
        SELECT e.*
        FROM Eventos e
        WHERE e.UsuarioId = ? AND e.status = 'aprovado_pendente_pagamento'
        ORDER BY e.data_aprovacao DESC
      `;
      const [rows] = await pool.query(query, [usuarioId]);
      return rows;
    } catch (error) {
      console.error("Erro ao listar eventos aguardando pagamento:", error);
      throw error;
    }
  },

  // Pesquisar eventos aprovados
  pesquisar: async (termoPesquisa) => {
    try {
      const termo = `%${termoPesquisa}%`;
      const query = `
        SELECT e.*, u.NomeCompleto
        FROM Eventos e
        JOIN Usuarios u ON e.UsuarioId = u.id
        WHERE e.status = 'aprovado_pago' 
        AND (e.data_fim_anuncio IS NULL OR e.data_fim_anuncio > NOW())
        AND (
          LOWER(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(e.NomeEvento, 'ã', 'a'), 'á', 'a'), 'à', 'a'), 'â', 'a'), 'ç', 'c')) LIKE LOWER(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(?, 'ã', 'a'), 'á', 'a'), 'à', 'a'), 'â', 'a'), 'ç', 'c'))
          OR LOWER(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(e.DescricaoEvento, 'ã', 'a'), 'á', 'a'), 'à', 'a'), 'â', 'a'), 'ç', 'c')) LIKE LOWER(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(?, 'ã', 'a'), 'á', 'a'), 'à', 'a'), 'â', 'a'), 'ç', 'c'))
          OR LOWER(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(e.local, 'ã', 'a'), 'á', 'a'), 'à', 'a'), 'â', 'a'), 'ç', 'c')) LIKE LOWER(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(?, 'ã', 'a'), 'á', 'a'), 'à', 'a'), 'â', 'a'), 'ç', 'c'))
          OR DATE_FORMAT(e.data_evento, '%d/%m/%Y') LIKE ?
          OR (LOWER(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(?, 'ã', 'a'), 'á', 'a'), 'à', 'a'), 'â', 'a'), 'ç', 'c')) = 'gratis' AND e.ValorEvento = 0)
          OR (LOWER(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(?, 'ã', 'a'), 'á', 'a'), 'à', 'a'), 'â', 'a'), 'ç', 'c')) = 'gratuito' AND e.ValorEvento = 0)
        )
        ORDER BY e.data_aprovacao DESC
      `;
      const [rows] = await pool.query(query, [termo, termo, termo, termo, termoPesquisa, termoPesquisa]);
      return rows;
    } catch (error) {
      console.error("Erro ao pesquisar eventos:", error);
      throw error;
    }
  },


};

module.exports = EventoModel;
