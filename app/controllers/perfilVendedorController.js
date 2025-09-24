const UsuarioModel = require('../models/model-usuario');
const VendedorModel = require('../models/model-vendedor');
const PerfilModel = require('../models/model-perfil');
const ProdutoModel = require('../models/model-produto');
const AvaliacaoModel = require('../models/model-avaliacao');

const perfilVendedorController = {
    // Exibir perfil público do vendedor
    exibirPerfil: async (req, res) => {
        try {
            const vendedorId = req.params.id;

            // Buscar dados do vendedor
            const vendedor = await VendedorModel.buscarPorId(vendedorId);
            if (!vendedor) {
                return res.status(404).render('pages/erro', {
                    mensagem: 'Vendedor não encontrado',
                    usuario: req.session.usuario || null
                });
            }

            // Buscar dados do usuário
            const usuario = await UsuarioModel.findId(vendedor.UsuarioId);
            if (!usuario) {
                return res.status(404).render('pages/erro', {
                    mensagem: 'Usuário não encontrado',
                    usuario: req.session.usuario || null
                });
            }

            // Buscar perfil do vendedor
            const perfil = await PerfilModel.buscarPorUsuarioId(vendedor.UsuarioId);

            // Buscar produtos do vendedor
            const produtos = await ProdutoModel.buscarPorVendedor(vendedorId);

            // Buscar estatísticas do vendedor
            const estatisticas = await VendedorModel.buscarEstatisticas(vendedorId);

            // Buscar avaliações do vendedor
            const avaliacoes = await AvaliacaoModel.buscarPorVendedor(vendedorId);
            const mediaAvaliacoes = await AvaliacaoModel.calcularMediaVendedor(vendedorId);

            // Calcular média final (se não tiver avaliações, começa com 5)
            let mediaFinal = 5.0;
            let totalAvaliacoes = 0;

            if (mediaAvaliacoes && mediaAvaliacoes.totalAvaliacoes > 0) {
                mediaFinal = mediaAvaliacoes.media;
                totalAvaliacoes = mediaAvaliacoes.totalAvaliacoes;
            }

            res.render('pages/vendedor', {
                vendedor: {
                    id: vendedor.id,
                    cnpj: vendedor.CNPJ,
                    usuario: {
                        id: usuario.id,
                        nomeCompleto: usuario.NomeCompleto,
                        email: usuario.Email,
                        celular: usuario.Celular,
                        dataNascimento: usuario.DataNascimento
                    },
                    perfil: perfil || {},
                    estatisticas: estatisticas || {
                        totalProdutos: 0,
                        produtosAtivos: 0,
                        totalVendas: 0,
                        valorTotalVendas: 0
                    },
                    avaliacoes: {
                        avaliacoes: avaliacoes || [],
                        media: mediaFinal,
                        total: totalAvaliacoes
                    }
                },
                produtos: produtos || [],
                usuario: req.session.usuario || null
            });

        } catch (error) {
            console.error('Erro ao carregar perfil do vendedor:', error);
            res.status(500).render('pages/erro', {
                mensagem: 'Erro interno do servidor',
                usuario: req.session.usuario || null
            });
        }
    },

    // API para buscar dados do vendedor (para AJAX)
    buscarDadosVendedor: async (req, res) => {
        try {
            const vendedorId = req.params.id;

            const vendedor = await VendedorModel.buscarPorId(vendedorId);
            if (!vendedor) {
                return res.status(404).json({
                    success: false,
                    message: 'Vendedor não encontrado'
                });
            }

            const usuario = await UsuarioModel.findId(vendedor.UsuarioId);
            const perfil = await PerfilModel.buscarPorUsuarioId(vendedor.UsuarioId);
            const estatisticas = await VendedorModel.buscarEstatisticas(vendedorId);

            res.json({
                success: true,
                data: {
                    vendedor: {
                        id: vendedor.id,
                        cnpj: vendedor.CNPJ,
                        usuario: {
                            nomeCompleto: usuario.NomeCompleto,
                            email: usuario.Email,
                            celular: usuario.Celular
                        },
                        perfil: perfil || {},
                        estatisticas: estatisticas || {}
                    }
                }
            });

        } catch (error) {
            console.error('Erro ao buscar dados do vendedor:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor'
            });
        }
    }
};

module.exports = perfilVendedorController;
