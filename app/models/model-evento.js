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
      const { UsuarioId, DescricaoEvento, LinkEvento, ValorEvento, NomeEvento, valor_publicidade, data_evento, hora_evento, local } = eventoData;

      const query = `
        INSERT INTO Eventos
        (UsuarioId, DescricaoEvento, LinkEvento, ValorEvento, NomeEvento, valor_publicidade, data_evento, hora_evento, local)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const [result] = await pool.query(query, [
        UsuarioId,
        DescricaoEvento,
        LinkEvento,
        ValorEvento,
        NomeEvento,
        valor_publicidade,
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

  // Aprovar evento (muda para aprovado_pendente_pagamento)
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

  // Confirmar pagamento
  confirmarPagamento: async (id) => {
    try {
      const query = `
        UPDATE Eventos
        SET status = 'aprovado_pago', status_pagamento = 'pago'
        WHERE id = ?
      `;
      const [result] = await pool.query(query, [id]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error("Erro ao confirmar pagamento:", error);
      throw error;
    }
  },

  // Listar eventos aprovados e pagos para exibição pública
  listarAprovados: async () => {
    try {
      const query = `
        SELECT e.*, u.NomeCompleto
        FROM Eventos e
        JOIN Usuarios u ON e.UsuarioId = u.id
        WHERE e.status = 'aprovado_pago'
        ORDER BY e.data_aprovacao DESC
      `;
      const [rows] = await pool.query(query);
      return rows;
    } catch (error) {
      console.error("Erro ao listar eventos aprovados:", error);
      throw error;
    }
  },

  // Configuração dos planos de publicidade - facilmente modificável
  PLANOS_PUBLICIDADE: {
    7: 25.00,   // 7 dias = R$ 25,00
    14: 40.00,  // 14 dias = R$ 40,00
    21: 65.00   // 21 dias = R$ 65,00
  },

  // Calcular valor publicidade baseado na duração
  calcularValorPublicidade: function(duracao) {
    const valor = this.PLANOS_PUBLICIDADE[duracao];
    if (valor === undefined) {
      throw new Error('Duração inválida. Valores aceitos: 7, 14 ou 21 dias');
    }
    return valor;
  },

  // Obter planos disponíveis para referência
  getPlanosPublicidade: function() {
    return this.PLANOS_PUBLICIDADE;
  }
};

module.exports = EventoModel;
