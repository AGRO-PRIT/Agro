const NotificacaoModel = require('../models/model-notificacao');
const ClienteModel = require('../models/model-cliente');
const VendedorModel = require('../models/model-vendedor');

const notificacoesController = {
    // Exibir página de notificações
    exibirNotificacoes: async (req, res) => {
        try {
            const usuarioId = req.session.usuario.id;
            const isVendedor = req.session.usuario.isVendedor;
            const isCliente = req.session.usuario.isCliente;

            // Aplicar filtros da query string
            const filtros = {};
            
            if (req.query.status === 'lidas') {
                filtros.lida = 1;
            } else if (req.query.status === 'nao_lidas') {
                filtros.lida = 0;
            }

            if (req.query.tempo) {
                const hoje = new Date();
                switch (req.query.tempo) {
                    case 'hoje':
                        filtros.dataInicio = hoje.toISOString().split('T')[0];
                        filtros.dataFim = hoje.toISOString().split('T')[0];
                        break;
                    case 'semana':
                        const semanaAtras = new Date(hoje.getTime() - 7 * 24 * 60 * 60 * 1000);
                        filtros.dataInicio = semanaAtras.toISOString().split('T')[0];
                        break;
                    case 'mes':
                        const mesAtras = new Date(hoje.getTime() - 30 * 24 * 60 * 60 * 1000);
                        filtros.dataInicio = mesAtras.toISOString().split('T')[0];
                        break;
                    case 'ano':
                        const anoAtras = new Date(hoje.getTime() - 365 * 24 * 60 * 60 * 1000);
                        filtros.dataInicio = anoAtras.toISOString().split('T')[0];
                        break;
                }
            }

            if (req.query.dataPersonalizada) {
                filtros.dataInicio = req.query.dataPersonalizada;
            }

            if (req.query.ordem) {
                filtros.ordem = req.query.ordem;
            }

            const notificacoes = await NotificacaoModel.buscarPorUsuario(usuarioId, filtros);

            // Buscar dados do perfil
            let perfilData = {};
            if (isVendedor) {
                const vendedor = await VendedorModel.buscarPorUsuarioId(usuarioId);
                perfilData = {
                    nome: vendedor?.NomeFantasia || req.session.usuario.NomeCompleto,
                    tipo: 'Vendedor',
                    linkPerfil: '/contaVendedor'
                };
            } else if (isCliente) {
                const cliente = await ClienteModel.buscarPorUsuarioId(usuarioId);
                perfilData = {
                    nome: req.session.usuario.NomeCompleto,
                    tipo: 'Consumidor',
                    linkPerfil: '/contaConsumidor'
                };
            }

            res.render('pages/notificacoes', {
                usuario: req.session.usuario,
                notificacoes: notificacoes,
                perfil: perfilData,
                filtros: req.query
            });

        } catch (error) {
            console.error('Erro ao exibir notificações:', error);
            res.redirect('/');
        }
    },

    // Marcar notificação como lida/não lida
    alternarStatus: async (req, res) => {
        try {
            const { id } = req.params;
            const { acao } = req.body;
            const usuarioId = req.session.usuario.id;

            if (acao === 'marcar_lida') {
                await NotificacaoModel.marcarComoLida(id, usuarioId);
            } else if (acao === 'marcar_nao_lida') {
                await NotificacaoModel.marcarComoNaoLida(id, usuarioId);
            }

            res.json({ success: true });
        } catch (error) {
            console.error('Erro ao alterar status da notificação:', error);
            res.status(500).json({ success: false, error: 'Erro interno' });
        }
    },

    // API para contar notificações não lidas
    contarNaoLidas: async (req, res) => {
        try {
            const usuarioId = req.session.usuario.id;
            const total = await NotificacaoModel.contarNaoLidas(usuarioId);
            res.json({ total });
        } catch (error) {
            console.error('Erro ao contar notificações não lidas:', error);
            res.status(500).json({ total: 0 });
        }
    },

    // API para buscar últimas notificações
    buscarUltimas: async (req, res) => {
        try {
            const usuarioId = req.session.usuario.id;
            const notificacoes = await NotificacaoModel.buscarPorUsuario(usuarioId, { ordem: 'recentes' });
            const ultimas = notificacoes.slice(0, 2);
            res.json({ notificacoes: ultimas });
        } catch (error) {
            console.error('Erro ao buscar últimas notificações:', error);
            res.status(500).json({ notificacoes: [] });
        }
    }
};

module.exports = notificacoesController;