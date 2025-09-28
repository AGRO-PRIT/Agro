
const pool = require("../../config/pool-conexoes");

const AvaliacaoModel = {
  buscarPorProduto: async (produtoId) => {
  try {
    const query = `
      SELECT 
        a.id, a.ClienteId, a.ProdutoId, a.Nota, a.Comentario, a.DataAvaliacao,
        u.NomeCompleto as NomeCliente,
        p.ImgPathPerfil as FotoCliente,
        DATE_FORMAT(a.DataAvaliacao, '%d/%m/%Y') as DataFormatada
      FROM Avaliacoes a
      JOIN Cliente c ON a.ClienteId = c.id  
      JOIN Usuarios u ON c.UsuarioId = u.id
      LEFT JOIN Perfil p ON u.id = p.UsuarioId
      WHERE a.ProdutoId = ?
      ORDER BY a.DataAvaliacao DESC
    `;

      const [rows] = await pool.query(query, [produtoId]);

      // Buscar imagens de cada avaliação
      for (let avaliacao of rows) {
        avaliacao.Imagens = await AvaliacaoModel.buscarImagensPorAvaliacao(avaliacao.id);
      }

      return rows;
    } catch (error) {
      console.error("Erro ao buscar avaliações:", error);
      return [];
    }
  },

 buscarPorVendedor: async (vendedorId) => {
  try {
    const query = `
      SELECT 
        a.id, a.ClienteId, a.ProdutoId, a.Nota, a.Comentario, a.DataAvaliacao,
        u.NomeCompleto as NomeCliente,
        p.ImgPathPerfil as FotoCliente,
        DATE_FORMAT(a.DataAvaliacao, '%d/%m/%Y') as DataFormatada,
        pr.NomeProduto as NomeProduto,
        pr.ImgPath as ImagemProduto  
      FROM Avaliacoes a
      JOIN Cliente c ON a.ClienteId = c.id  
      JOIN Usuarios u ON c.UsuarioId = u.id
      LEFT JOIN Perfil p ON u.id = p.UsuarioId
      JOIN Produtos pr ON a.ProdutoId = pr.id
      WHERE a.VendedorId = ?
      ORDER BY pr.NomeProduto, a.DataAvaliacao DESC
    `;

    const [rows] = await pool.query(query, [vendedorId]);

    // Agrupar avaliações por produto
    const avaliacoesPorProduto = {};
    
    for (let avaliacao of rows) {
      if (!avaliacoesPorProduto[avaliacao.ProdutoId]) {
        avaliacoesPorProduto[avaliacao.ProdutoId] = {
          produtoId: avaliacao.ProdutoId,
          nomeProduto: avaliacao.NomeProduto,
          imagemProduto: avaliacao.ImagemProduto,
          avaliacoes: [],
          notaMedia: 0,
          totalAvaliacoes: 0
        };
      }
      
      avaliacoesPorProduto[avaliacao.ProdutoId].avaliacoes.push(avaliacao);
    }
    
    // Calcular média e total para cada produto
    for (let produtoId in avaliacoesPorProduto) {
      const produto = avaliacoesPorProduto[produtoId];
      produto.totalAvaliacoes = produto.avaliacoes.length;
      
      const somaNotas = produto.avaliacoes.reduce((total, av) => total + av.Nota, 0);
      produto.notaMedia = somaNotas / produto.totalAvaliacoes;
    }

    return Object.values(avaliacoesPorProduto);
  } catch (error) {
    console.error("Erro ao buscar avaliações por vendedor:", error);
    return [];
  }
},

calcularMedia: async (produtoId) => {
    try {
        const query = `
            SELECT
                AVG(Nota) as media,
                COUNT(*) as totalAvaliacoes
            FROM Avaliacoes
            WHERE ProdutoId = ?
        `;
        const [rows] = await pool.query(query, [produtoId]);

        return {
            media: rows[0]?.media ? parseFloat(rows[0].media) : 0,
            totalAvaliacoes: rows[0]?.totalAvaliacoes || 0
        };
    } catch (error) {
        console.error("Erro ao calcular média:", error);
        return { media: 0, totalAvaliacoes: 0 };
    }
},

calcularMediaVendedor: async (vendedorId) => {
    try {
        const query = `
            SELECT
                AVG(Nota) as media,
                COUNT(*) as totalAvaliacoes
            FROM Avaliacoes
            WHERE VendedorId = ?
        `;
        const [rows] = await pool.query(query, [vendedorId]);

        return {
            media: rows[0]?.media ? parseFloat(rows[0].media) : 0,
            totalAvaliacoes: rows[0]?.totalAvaliacoes || 0
        };
    } catch (error) {
        console.error("Erro ao calcular média do vendedor:", error);
        return { media: 0, totalAvaliacoes: 0 };
    }
},
  criar: async (avaliacaoData) => {
    try {
      const { ClienteId, ProdutoId, VendedorId, Nota, Comentario } = avaliacaoData;

      const query = `
        INSERT INTO Avaliacoes 
        (ClienteId, ProdutoId, VendedorId, Nota, Comentario, DataAvaliacao) 
        VALUES (?, ?, ?, ?, ?, NOW())
      `;

      const [result] = await pool.query(query, [
        ClienteId, ProdutoId, VendedorId, Nota, Comentario
      ]);

      return result.insertId;
    } catch (error) {
      console.error("Erro ao criar avaliação:", error);
      throw error;
    }
  },

  criarImagens: async (avaliacaoId, imagens) => {
    try {
      if (!imagens || imagens.length === 0) return;
      const values = imagens.map(img => [avaliacaoId, img]);
      const query = `
        INSERT INTO Avaliacoes_imagens (AvaliacaoId, imgPath) 
        VALUES ?
      `;
      await pool.query(query, [values]);
    } catch (error) {
      console.error("Erro ao salvar imagens da avaliação:", error);
      throw error;
    }
  },

  buscarImagensPorAvaliacao: async (avaliacaoId) => {
    try {
      const [rows] = await pool.query(
        "SELECT imgPath FROM Avaliacoes_imagens WHERE AvaliacaoId = ?",
        [avaliacaoId]
      );
      return rows;
    } catch (error) {
      console.error("Erro ao buscar imagens da avaliação:", error);
      return [];
    }
  },

  buscarPorId: async (id) => {
    try {
      const query = "SELECT * FROM Avaliacoes WHERE id = ?";
      const [rows] = await pool.query(query, [id]);
      return rows[0];
    } catch (error) {
      console.error("Erro ao buscar avaliação por ID:", error);
      throw error;
    }
  },

  apagarAvaliacao: async (id) => {
    try {
      // Primeiro, deletar imagens associadas
      await pool.query("DELETE FROM Avaliacoes_imagens WHERE AvaliacaoId = ?", [id]);
      // Depois, deletar a avaliação
      await pool.query("DELETE FROM Avaliacoes WHERE id = ?", [id]);
    } catch (error) {
      console.error("Erro ao apagar avaliação:", error);
      throw error;
    }
  }
};

module.exports = AvaliacaoModel;
