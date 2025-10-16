const pool = require("../../config/pool-conexoes");

const AdmModel = {
  // Estatísticas de vendedores
  getVendedoresStats: async () => {
    try {
      const query = `
        SELECT
          COUNT(v.id) as total,
          SUM(CASE WHEN pv.Ativo = 1 THEN 1 ELSE 0 END) as ativos,
          SUM(CASE WHEN DATE(u.DataCadastro) = CURDATE() THEN 1 ELSE 0 END) as novosHoje
        FROM Vendedores v
        LEFT JOIN Planosconsumidores pv ON v.UsuarioId = pv.UsuarioId
        LEFT JOIN Usuarios u ON v.UsuarioId = u.id
      `;
      const [rows] = await pool.query(query);
      const result = rows[0];
      
      return rows[0];
    } catch (error) {
      console.error("Erro ao buscar estatísticas de vendedores:", error);
      throw error;
    }
  },

  // Estatísticas de clientes
  getClientesStats: async () => {
    try {
      const query = `
        SELECT
          COUNT(c.id) as total,
          COUNT(CASE WHEN u.EmailVerificado = 1 THEN 1 ELSE NULL END) as ativos,
          SUM(CASE WHEN DATE(u.DataCadastro) = CURDATE() THEN 1 ELSE 0 END) as novosHoje
        FROM Cliente c
        LEFT JOIN Usuarios u ON c.UsuarioId = u.id
      `;
      const [rows] = await pool.query(query);
      const result = rows[0];
      
      return rows[0];
    } catch (error) {
      console.error("Erro ao buscar estatísticas de clientes:", error);
      throw error;
    }
  },

  // Estatísticas de produtos
  getProdutosStats: async () => {
    try {
      // Produtos ativos
      const queryAtivos = "SELECT COUNT(*) as ativos FROM Produtos WHERE Ativo = 1";
      const [ativosResult] = await pool.query(queryAtivos);
      const ativos = ativosResult[0].ativos;

      // Produto mais vendido nas últimas 24 horas
      const queryMaisVendido = `
        SELECT
          p.NomeProduto,
          SUM(pi.quantidade) as quantidadeVendida
        FROM Pedido_itens pi
        JOIN Produtos p ON pi.produto_id = p.id
        JOIN Pedidos ped ON pi.pedido_id = ped.id
        WHERE ped.data_pedido >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
        GROUP BY p.id
        ORDER BY quantidadeVendida DESC
        LIMIT 1
      `;
      const [maisVendidoResult] = await pool.query(queryMaisVendido);
      const maisVendido = maisVendidoResult.length > 0 ? maisVendidoResult[0] : null;

      return { ativos, maisVendido };
    } catch (error) {
      console.error("Erro ao buscar estatísticas de produtos:", error);
      throw error;
    }
  },

  // Relatórios com filtro
  getRelatorios: async (filtro) => {
    try {
      let dateCondition = "";
      switch (filtro) {
        case 'dia':
          dateCondition = "DATE(data_pedido) = CURDATE()";
          break;
        case 'semana':
          dateCondition = "YEARWEEK(data_pedido) = YEARWEEK(CURDATE())";
          break;
        case 'mes':
          dateCondition = "YEAR(data_pedido) = YEAR(CURDATE()) AND MONTH(data_pedido) = MONTH(CURDATE())";
          break;
        case 'ano':
          dateCondition = "YEAR(data_pedido) = YEAR(CURDATE())";
          break;
        default:
          dateCondition = "1=1"; // todos
      }

      const query = `
        SELECT
          SUM(valor_total) as faturamento,
          COUNT(*) as qtdPedidos
        FROM Pedidos
        WHERE ${dateCondition}
      `;
      const [rows] = await pool.query(query);
      const result = rows[0];

      // Valores fictícios para reembolsos e taxas
      const reembolsos = 1500.00; // fictício
      const taxas = 750.00; // fictício

      return {
        faturamento: result.faturamento || 0,
        qtdPedidos: result.qtdPedidos || 0,
        reembolsos,
        taxas
      };
    } catch (error) {
      console.error("Erro ao buscar relatórios:", error);
      throw error;
    }
  },

  // Estatísticas de denúncias
  getDenunciasStats: async () => {
    try {
      const query = `
        SELECT
          COUNT(CASE WHEN status = 'pendente' THEN 1 END) as ativas,
          COUNT(CASE WHEN tipo = 'produto' AND status = 'pendente' THEN 1 END) as produtos,
          COUNT(*) as sistema
        FROM Denuncias
      `;
      const [rows] = await pool.query(query);
      return rows[0];
    } catch (error) {
      console.error("Erro ao buscar estatísticas de denúncias:", error);
      throw error;
    }
  },

  // Buscar admin por email
  buscarPorEmail: async (email) => {
    try {
      const query = "SELECT * FROM Admin WHERE email = ?";
      const [rows] = await pool.query(query, [email]);
      return rows[0];
    } catch (error) {
      console.error("Erro ao buscar admin por email:", error);
      throw error;
    }
  }
};

module.exports = AdmModel;
