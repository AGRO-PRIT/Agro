const AdmModel = require("../models/model-adm");
const DenunciaModel = require("../models/model-denuncia");
const ProdutoModel = require("../models/model-produto");
const AvaliacaoModel = require("../models/model-avaliacao");
const EventoModel = require("../models/model-evento");
const pool = require("../../config/pool-conexoes");
const bcrypt = require('bcrypt');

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

      // Renderizar view do admin
      res.render('pages/admin/homeADM', {
        vendedoresStats,
        clientesStats,
        produtosStats,
        relatorios
      });

    } catch (error) {
      console.error("Erro no controller adm inicio:", error);
      res.status(500).send("Erro interno");
    }
  },

  // Listar todas as denúncias
  listarDenuncias: async (req, res) => {
    try {
      const denuncias = await DenunciaModel.listarDenuncias();
      res.render('pages/admin/denuncias', { denuncias });
    } catch (error) {
      console.error("Erro ao listar denúncias:", error);
      res.status(500).send("Erro interno");
    }
  },

  // Resolver denúncia com ações
  resolverDenuncia: async (req, res) => {
    try {
      const { id } = req.params;
      const { acao_excluir_item, acao_desativar_usuario, anotacao } = req.body;

      const denuncia = await DenunciaModel.buscarPorId(id);
      if (!denuncia) {
        return res.status(404).json({ success: false, message: 'Denúncia não encontrada.' });
      }

      // Ações baseadas no tipo
      if (denuncia.tipo === 'comentario' && acao_excluir_item) {
        await AvaliacaoModel.apagarAvaliacao(denuncia.id_item);
      } else if (denuncia.tipo === 'produto' && acao_excluir_item) {
        await ProdutoModel.deletarProduto(denuncia.id_item);
      } else if (denuncia.tipo === 'evento' && acao_excluir_item) {
        // Assumir que há um model para eventos
        const queryDeleteEvento = "DELETE FROM Eventos WHERE id = ?";
        await pool.query(queryDeleteEvento, [denuncia.id_item]);
      }

      // Desativar usuário se aplicável
      if (acao_desativar_usuario) {
        let usuarioId = null;
        if (denuncia.tipo === 'comentario') {
          // Buscar usuario do cliente que fez o comentário
          const avaliacao = await AvaliacaoModel.buscarPorId(denuncia.id_item);
          if (avaliacao) {
            const cliente = await pool.query("SELECT UsuarioId FROM Cliente WHERE id = ?", [avaliacao.ClienteId]);
            usuarioId = cliente[0][0].UsuarioId;
          }
        } else if (denuncia.tipo === 'produto') {
          // Buscar usuario do vendedor
          const produto = await ProdutoModel.buscarPorId(denuncia.id_item);
          if (produto) {
            const vendedor = await pool.query("SELECT UsuarioId FROM Vendedores WHERE id = ?", [produto.VendedorId]);
            usuarioId = vendedor[0][0].UsuarioId;
          }
        } else if (denuncia.tipo === 'evento') {
          // Usuario que criou o evento
          const evento = await pool.query("SELECT UsuarioId FROM Eventos WHERE id = ?", [denuncia.id_item]);
          usuarioId = evento[0][0].UsuarioId;
        } else if (denuncia.tipo === 'usuario') {
          usuarioId = denuncia.id_item;
        }

        if (usuarioId) {
          const queryDesativar = "UPDATE Usuarios SET Ativo = 0 WHERE id = ?";
          await pool.query(queryDesativar, [usuarioId]);
        }
      }

      // Marcar denúncia como resolvida com anotação opcional
      await DenunciaModel.resolverDenuncia(id, anotacao);

      res.json({ success: true, message: 'Denúncia resolvida com sucesso.' });
    } catch (error) {
      console.error("Erro ao resolver denúncia:", error);
      res.status(500).json({ success: false, message: 'Erro interno ao resolver denúncia.' });
    }
  },

  // Reabrir denúncia
  reabrirDenuncia: async (req, res) => {
    try {
      const { id } = req.params;

      const denuncia = await DenunciaModel.buscarPorId(id);
      if (!denuncia) {
        return res.status(404).json({ success: false, message: 'Denúncia não encontrada.' });
      }

      await DenunciaModel.reabrirDenuncia(id);

      res.json({ success: true, message: 'Denúncia reaberta com sucesso.' });
    } catch (error) {
      console.error("Erro ao reabrir denúncia:", error);
      res.status(500).json({ success: false, message: 'Erro interno ao reabrir denúncia.' });
    }
  },

  // Ver detalhes da denúncia
  verDetalhesDenuncia: async (req, res) => {
    try {
      const { id } = req.params;
      const denuncia = await DenunciaModel.buscarDetalhesCompletos(id);
      
      if (!denuncia) {
        return res.status(404).render('pages/admin/denuncias', {
          denuncias: [],
          erro: 'Denúncia não encontrada.'
        });
      }

      res.render('pages/admin/detalhes-denuncia', { denuncia });
    } catch (error) {
      console.error("Erro ao buscar detalhes da denúncia:", error);
      res.status(500).send("Erro interno");
    }
  },

  // Excluir item denunciado
  excluirItemDenunciado: async (req, res) => {
    try {
      const { id } = req.params;
      const { tipo, itemId } = req.body;

      if (tipo === 'comentario') {
        await AvaliacaoModel.apagarAvaliacao(itemId);
      } else if (tipo === 'produto') {
        await ProdutoModel.deletarProduto(itemId);
      } else if (tipo === 'evento') {
        await pool.query("DELETE FROM Eventos WHERE id = ?", [itemId]);
      }

      res.json({ success: true, message: `${tipo.charAt(0).toUpperCase() + tipo.slice(1)} excluído com sucesso.` });
    } catch (error) {
      console.error("Erro ao excluir item:", error);
      res.status(500).json({ success: false, message: 'Erro interno ao excluir item.' });
    }
  },

  // Desativar usuário relacionado à denúncia
  desativarUsuarioDenunciado: async (req, res) => {
    try {
      const { id } = req.params;
      const denuncia = await DenunciaModel.buscarPorId(id);
      
      if (!denuncia) {
        return res.status(404).json({ success: false, message: 'Denúncia não encontrada.' });
      }

      let usuarioId = null;
      
      if (denuncia.tipo === 'comentario') {
        const avaliacao = await AvaliacaoModel.buscarPorId(denuncia.id_item);
        if (avaliacao) {
          const cliente = await pool.query("SELECT UsuarioId FROM Cliente WHERE id = ?", [avaliacao.ClienteId]);
          usuarioId = cliente[0][0].UsuarioId;
        }
      } else if (denuncia.tipo === 'produto') {
        const produto = await ProdutoModel.buscarPorId(denuncia.id_item);
        if (produto) {
          const vendedor = await pool.query("SELECT UsuarioId FROM Vendedores WHERE id = ?", [produto.VendedorId]);
          usuarioId = vendedor[0][0].UsuarioId;
        }
      } else if (denuncia.tipo === 'evento') {
        const evento = await pool.query("SELECT UsuarioId FROM Eventos WHERE id = ?", [denuncia.id_item]);
        usuarioId = evento[0][0].UsuarioId;
      } else if (denuncia.tipo === 'usuario') {
        usuarioId = denuncia.id_item;
      }

      if (usuarioId) {
        await pool.query("UPDATE Usuarios SET Ativo = 0 WHERE id = ?", [usuarioId]);
        res.json({ success: true, message: 'Usuário desativado com sucesso.' });
      } else {
        res.status(404).json({ success: false, message: 'Usuário não encontrado.' });
      }
    } catch (error) {
      console.error("Erro ao desativar usuário:", error);
      res.status(500).json({ success: false, message: 'Erro interno ao desativar usuário.' });
    }
  },

  // Listar eventos pendentes para aprovação
  listarEventosPendentes: async (req, res) => {
    try {
      const eventos = await EventoModel.listarPendentes() || [];
      console.log('Eventos pendentes:', eventos);
      res.render('pages/admin/eventos', { eventos });
    } catch (error) {
      console.error("Erro ao listar eventos pendentes:", error);
      res.render('pages/admin/eventos', { eventos: [] });
    }
  },

  // Aprovar evento
  aprovarEvento: async (req, res) => {
    try {
      const eventoId = req.params.id;
      const sucesso = await EventoModel.aprovar(eventoId);
      if (sucesso) {
        res.json({ success: true, message: 'Evento aprovado! O vendedor será notificado para pagamento.' });
      } else {
        res.status(404).json({ success: false, message: 'Evento não encontrado' });
      }
    } catch (error) {
      console.error("Erro ao aprovar evento:", error);
      res.status(500).json({ success: false, message: 'Erro ao aprovar evento' });
    }
  },

  // Rejeitar evento
  rejeitarEvento: async (req, res) => {
    try {
      const eventoId = req.params.id;
      const justificativa = req.body.justificativa || 'Sem justificativa';
      const sucesso = await EventoModel.rejeitar(eventoId, justificativa);
      if (sucesso) {
        res.json({ success: true, message: 'Evento rejeitado com sucesso.' });
      } else {
        res.status(404).json({ success: false, message: 'Evento não encontrado' });
      }
    } catch (error) {
      console.error("Erro ao rejeitar evento:", error);
      res.status(500).json({ success: false, message: 'Erro ao rejeitar evento' });
    }
  },

  // API para dados do dashboard
  getDashboardData: async (req, res) => {
    try {
      const periodo = req.query.periodo || 'semana';
      const vendedoresStats = await AdmModel.getVendedoresStats();
      const clientesStats = await AdmModel.getClientesStats();
      const produtosStats = await AdmModel.getProdutosStats();
      const relatorios = await AdmModel.getRelatorios(periodo);
      const denunciasStats = await AdmModel.getDenunciasStats();

      res.json({
        vendedoresStats,
        clientesStats,
        produtosStats,
        relatorios,
        denunciasStats
      });
    } catch (error) {
      console.error("Erro ao buscar dados do dashboard:", error);
      res.status(500).json({ error: 'Erro interno' });
    }
  },

  // Exibir página de login do admin
  exibirLogin: (req, res) => {
    res.render('pages/admin/loginADM', {
      dados: {},
      erros: [],
      sucesso: null
    });
  },

  // Autenticar admin
  autenticarAdmin: async (req, res) => {
    const { email, senha } = req.body;
    
    try {
      const admin = await AdmModel.buscarPorEmail(email);
      
      if (!admin) {
        return res.render('pages/admin/loginADM', {
          dados: { email },
          erros: [{ msg: 'Email ou senha inválidos' }],
          sucesso: null
        });
      }
      
      const senhaValida = await bcrypt.compare(senha, admin.senha);
      
      if (!senhaValida) {
        return res.render('pages/admin/loginADM', {
          dados: { email },
          erros: [{ msg: 'Email ou senha inválidos' }],
          sucesso: null
        });
      }
      
      if (!admin.ativo) {
        return res.render('pages/admin/loginADM', {
          dados: { email },
          erros: [{ msg: 'Conta de administrador desativada' }],
          sucesso: null
        });
      }
      
      // Criar sessão do admin
      req.session.admin = {
        id: admin.id,
        email: admin.email,
        nome: admin.nome,
        isAdmin: true
      };
      
      res.redirect('/homeADM');
      
    } catch (error) {
      console.error('Erro na autenticação do admin:', error);
      res.render('pages/admin/loginADM', {
        dados: { email },
        erros: [{ msg: 'Erro interno do servidor' }],
        sucesso: null
      });
    }
  }
};

module.exports = admController;
