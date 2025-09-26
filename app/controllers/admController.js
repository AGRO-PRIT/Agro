const AdmModel = require("../models/model-adm");

const admController = {
  inicio: async (req, res) => {
    try {
      // Buscar estatísticas de vendedores
      const vendedoresStats = await AdmModel.getVendedoresStats();
      console.log("Estatísticas de Vendedores:", vendedoresStats);

      // Buscar estatísticas de clientes
      const clientesStats = await AdmModel.getClientesStats();
      console.log("Estatísticas de Clientes:", clientesStats);

      // Buscar estatísticas de produtos
      const produtosStats = await AdmModel.getProdutosStats();
      console.log("Estatísticas de Produtos:", produtosStats);

      // Buscar relatórios (padrão: dia)
      const relatorios = await AdmModel.getRelatorios('dia');
      console.log("Relatórios (Dia):", relatorios);

      // Para teste, buscar com outros filtros
      const relatoriosSemana = await AdmModel.getRelatorios('semana');
      console.log("Relatórios (Semana):", relatoriosSemana);

      const relatoriosMes = await AdmModel.getRelatorios('mes');
      console.log("Relatórios (Mês):", relatoriosMes);

      const relatoriosAno = await AdmModel.getRelatorios('ano');
      console.log("Relatórios (Ano):", relatoriosAno);

      // Por enquanto, apenas console.log, sem renderizar view
      res.send("por enquanto os dados estão aparecendo no terminal/console");

    } catch (error) {
      console.error("Erro no controller adm inicio:", error);
      res.status(500).send("Erro interno");
    }
  }
};

module.exports = admController;
