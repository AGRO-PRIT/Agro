const PerfilModel = require('../models/model-perfil');
const uploader = require('../utils/uploader')('app/public/imagens/perfil');
const path = require('path');
const fs = require('fs');

const perfilController = {
    buscarPerfil: async (req, res) => {
        try {
            const perfil = await PerfilModel.buscarPorUsuarioId(req.session.usuario.id);
            
            res.json({
                success: true,
                data: {
                    NomeUsuario: perfil?.NomeUsuario || '',
                    Descricao: perfil?.Descricao || '',
                    ImgPathPerfil: perfil?.ImgPathPerfil || null
                }
            });
        } catch (error) {
            console.error("Erro ao buscar perfil:", error);
            res.status(500).json({ 
                success: false, 
                message: 'Erro ao buscar perfil' 
            });
        }
    },

    atualizarPerfil: [
        uploader('fotoPerfil'),
        async (req, res) => {
            try {
                const { nomeUsuario, descricao, removerFoto } = req.body;
                const usuarioId = req.session.usuario.id;
                
                const perfilAtual = await PerfilModel.buscarPorUsuarioId(usuarioId);
                let nomeArquivo = perfilAtual?.ImgPathPerfil;

                if (removerFoto === 'true') {
                    // Remove a foto existente
                    if (perfilAtual?.ImgPathPerfil) {
                        const caminho = path.join(__dirname, '../../public/imagens/perfil', perfilAtual.ImgPathPerfil);
                        if (fs.existsSync(caminho)) {
                            fs.unlinkSync(caminho);
                        }
                    }
                    nomeArquivo = null;
                } else if (req.file) {
                    // Remove a foto antiga se existir
                    if (perfilAtual?.ImgPathPerfil) {
                        const caminhoAntigo = path.join(__dirname, '../../public/imagens/perfil', perfilAtual.ImgPathPerfil);
                        if (fs.existsSync(caminhoAntigo)) {
                            fs.unlinkSync(caminhoAntigo);
                        }
                    }
                    nomeArquivo = req.file.filename;
                }

                        // Atualizar perfil
                await PerfilModel.criarOuAtualizar({
                    UsuarioId: usuarioId,
                    NomeUsuario: nomeUsuario,
                    Descricao: descricao,
                    ImgPathPerfil: nomeArquivo
                });

                // Atualizar a sessão com o novo nome do perfil
                if (nomeUsuario && nomeUsuario.trim()) {
                    req.session.usuario.nomeExibicao = nomeUsuario;
                }

                res.json({ 
                    success: true, 
                    message: 'Perfil atualizado com sucesso!',
                    ImgPathPerfil: nomeArquivo  
                });
            } catch (error) {
                console.error("Erro ao atualizar perfil:", error);
                res.status(500).json({ 
                    success: false, 
                    message: 'Erro ao atualizar perfil' 
                });
            }
        }
    ],

    exibirPerfil: async (req, res) => {
        try {
            const usuarioId = req.session.usuario.id;
            const clienteId = req.session.usuario.clienteId;
            
            // Buscar perfil (já existente)
            const perfil = await PerfilModel.buscarPorUsuarioId(usuarioId);
            
            // ✅ BUSCAR NOVOS DADOS: Histórico de compras
            const produtosComprados = await PerfilModel.buscarProdutosComprados(clienteId);
            const totalCompras = await PerfilModel.buscarTotalCompras(clienteId);
            
            res.render('pages/Conta-consumidor/contaConsumidor', {
                usuario: req.session.usuario,
                perfil: perfil || {},
                
                produtosComprados: produtosComprados || [],
                totalCompras: totalCompras || { total_produtos: 0, total_itens: 0, valor_total_gasto: 0 }
            });
            
        } catch (error) {
            console.error('Erro ao carregar perfil:', error);
            res.render('pages/Conta-consumidor/contaConsumidor', {
                usuario: req.session.usuario,
                perfil: {},
                produtosComprados: [],
                totalCompras: { total_produtos: 0, total_itens: 0, valor_total_gasto: 0 }
            });
        }
    }
};

module.exports = perfilController;