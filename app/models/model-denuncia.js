const pool = require("../../config/pool-conexoes");

const DenunciaModel = {
  // Criar uma nova denúncia
  criarDenuncia: async (tipo, id_item, usuario_denunciante, motivo) => {
    try {
      const query = `
        INSERT INTO Denuncias (tipo, id_item, usuario_denunciante, motivo)
        VALUES (?, ?, ?, ?)
      `;
      const [result] = await pool.query(query, [tipo, id_item, usuario_denunciante, motivo]);
      return result.insertId;
    } catch (error) {
      console.error("Erro ao criar denúncia:", error);
      throw error;
    }
  },

  // Listar todas as denúncias (pendentes e resolvidas)
  listarDenuncias: async () => {
    try {
      const query = `
        SELECT
          d.*,
          u.NomeCompleto as nome_denunciante,
          CASE
            WHEN d.tipo = 'comentario' THEN u2.NomeCompleto
            ELSE NULL
          END as nome_alvo,
          CASE
            WHEN d.tipo = 'comentario' THEN av.Comentario
            ELSE NULL
          END as comentario_alvo
        FROM Denuncias d
        JOIN Usuarios u ON d.usuario_denunciante = u.id
        LEFT JOIN avaliacoes av ON d.id_item = av.id AND d.tipo = 'comentario'
        LEFT JOIN cliente c ON av.ClienteId = c.id
        LEFT JOIN usuarios u2 ON c.UsuarioId = u2.id
        ORDER BY d.data_denuncia DESC
      `;
      const [rows] = await pool.query(query);
      return rows;
    } catch (error) {
      console.error("Erro ao listar denúncias:", error);
      throw error;
    }
  },

  // Resolver denúncia (marcar como resolvido com anotação opcional)
  resolverDenuncia: async (id, anotacao = null) => {
    try {
      const query = `
        UPDATE Denuncias SET status = 'resolvido', anotacao_admin = ? WHERE id = ?
      `;
      await pool.query(query, [anotacao, id]);
    } catch (error) {
      console.error("Erro ao resolver denúncia:", error);
      throw error;
    }
  },

  // Buscar denúncia por ID
  buscarPorId: async (id) => {
    try {
      const query = "SELECT * FROM Denuncias WHERE id = ?";
      const [rows] = await pool.query(query, [id]);
      return rows[0];
    } catch (error) {
      console.error("Erro ao buscar denúncia:", error);
      throw error;
    }
  },

  // Reabrir denúncia (marcar como pendente novamente)
  reabrirDenuncia: async (id) => {
    try {
      const query = `
        UPDATE Denuncias SET status = 'pendente' WHERE id = ?
      `;
      await pool.query(query, [id]);
    } catch (error) {
      console.error("Erro ao reabrir denúncia:", error);
      throw error;
    }
  },

  // Buscar detalhes completos da denúncia
  buscarDetalhesCompletos: async (id) => {
    try {
      const query = `
        SELECT
          d.*,
          u.NomeCompleto as nome_denunciante,
          u.Email as email_denunciante,
          u.Celular as celular_denunciante,
          CASE
            WHEN d.tipo = 'comentario' THEN (
              SELECT CONCAT(u2.NomeCompleto, ' (', u2.Email, ')') 
              FROM avaliacoes av 
              JOIN cliente c ON av.ClienteId = c.id 
              JOIN usuarios u2 ON c.UsuarioId = u2.id 
              WHERE av.id = d.id_item
            )
            WHEN d.tipo = 'produto' THEN (
              SELECT CONCAT(p.NomeProduto, ' - Vendedor: ', u3.NomeCompleto)
              FROM produtos p 
              JOIN vendedores v ON p.VendedorId = v.id 
              JOIN usuarios u3 ON v.UsuarioId = u3.id 
              WHERE p.id = d.id_item
            )
            WHEN d.tipo = 'evento' THEN (
              SELECT CONCAT(e.NomeEvento, ' - Criador: ', u4.NomeCompleto)
              FROM eventos e 
              JOIN usuarios u4 ON e.UsuarioId = u4.id 
              WHERE e.id = d.id_item
            )
            WHEN d.tipo = 'usuario' THEN (
              SELECT CONCAT(u5.NomeCompleto, ' (', u5.Email, ')')
              FROM usuarios u5 
              WHERE u5.id = d.id_item
            )
            ELSE 'N/A'
          END as detalhes_alvo,
          CASE
            WHEN d.tipo = 'comentario' THEN (
              SELECT av.Comentario 
              FROM avaliacoes av 
              WHERE av.id = d.id_item
            )
            ELSE NULL
          END as comentario_alvo
        FROM Denuncias d
        JOIN Usuarios u ON d.usuario_denunciante = u.id
        WHERE d.id = ?
      `;
      const [rows] = await pool.query(query, [id]);
      return rows[0];
    } catch (error) {
      console.error("Erro ao buscar detalhes completos da denúncia:", error);
      throw error;
    }
  }
};

module.exports = DenunciaModel;
