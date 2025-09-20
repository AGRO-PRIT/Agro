

const AvaliacaoModel = require('../models/model-avaliacao');
const VendedorModel = require('../models/model-vendedor');
const pool = require('../../config/pool-conexoes');
const uploadMiddleware = require('../utils/uploader-avaliacoes');
const fs = require('fs');
const path = require('path');

exports.criarAvaliacao = async (req, res) => {
  uploadMiddleware(req, res, async (err) => {
    try {
      if (err) {
        return res.status(400).json({
          success: false,
          message: 'Erro no upload da imagem: ' + err.message
        });
      }

      const { produtoId, nota, comentario } = req.body;
      const usuarioId = req.session.usuario?.id;

      if (!usuarioId) {
        if (req.files && req.files.length > 0) {
          req.files.forEach(file => fs.unlinkSync(file.path));
        }
        return res.status(401).json({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      // Buscar VendedorId do produto
      const [produto] = await pool.query(
        'SELECT VendedorId FROM Produtos WHERE id = ?',
        [produtoId]
      );

      if (!produto.length) {
        if (req.files && req.files.length > 0) {
          req.files.forEach(file => fs.unlinkSync(file.path));
        }
        return res.status(404).json({
          success: false,
          message: 'Produto não encontrado'
        });
      }

      // Verificar se o usuário é cliente
      const [cliente] = await pool.query(
        'SELECT id FROM Cliente WHERE UsuarioId = ?',
        [usuarioId]
      );

      if (!cliente.length) {
        if (req.files && req.files.length > 0) {
          req.files.forEach(file => fs.unlinkSync(file.path));
        }
        return res.status(403).json({
          success: false,
          message: 'Apenas clientes podem fazer avaliações'
        });
      }

      // Processar imagens
      let imgPaths = [];
      if (req.files && req.files.length > 0) {
        imgPaths = req.files.map(f => f.filename);
      }

      const avaliacaoData = {
        ClienteId: cliente[0].id,
        ProdutoId: produtoId,
        VendedorId: produto[0].VendedorId,
        Nota: parseInt(nota),
        Comentario: comentario
      };

      const avaliacaoId = await AvaliacaoModel.criar(avaliacaoData);

      // Salvar imagens da avaliação
      if (imgPaths.length > 0) {
        await AvaliacaoModel.criarImagens(avaliacaoId, imgPaths);
      }

      res.json({
        success: true,
        message: 'Avaliação enviada com sucesso!',
        data: { 
          avaliacaoId,
          imagens: imgPaths.map(p => `/imagens/avaliacoes/${p}`)
        }
      });

    } catch (error) {
      console.error("Erro ao criar avaliação:", error);

      if (req.files && req.files.length > 0) {
        req.files.forEach(file => fs.unlinkSync(file.path));
      }

      res.status(500).json({
        success: false,
        message: 'Erro ao enviar avaliação'
      });
    }
  });
};

exports.apagarAvaliacao = async (req, res) => {
    try {
        const avaliacaoId = req.params.id;
        const usuarioId = req.session.usuario?.id;

        if (!usuarioId) {
            return res.status(401).json({ 
                success: false, 
                message: 'Usuário não autenticado' 
            });
        }

        // 1. Buscar o ID do cliente baseado no usuarioId
        const [cliente] = await pool.query(
            'SELECT id FROM Cliente WHERE UsuarioId = ?',
            [usuarioId]
        );

        if (!cliente.length) {
            return res.status(403).json({ 
                success: false, 
                message: 'Apenas clientes podem apagar avaliações' 
            });
        }

        const clienteId = cliente[0].id;

        // 2. Verificar se a avaliação pertence a este cliente
        const [avaliacao] = await pool.query(
            'SELECT * FROM Avaliacoes WHERE id = ? AND ClienteId = ?',
            [avaliacaoId, clienteId]
        );

        if (!avaliacao.length) {
            return res.status(404).json({ 
                success: false, 
                message: 'Avaliação não encontrada ou você não tem permissão para apagá-la' 
            });
        }

        // 3. Primeiro apagar as imagens da avaliação (se houver)
        const [imagens] = await pool.query(
            'SELECT imgPath FROM Avaliacoes_imagens WHERE AvaliacaoId = ?',
            [avaliacaoId]
        );

        // 4. Apagar arquivos físicos das imagens
        imagens.forEach(imagem => {
            const filePath = path.join(__dirname, '../../public/imagens/avaliacoes', imagem.imgPath);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        });

        // 5. Apagar registros do banco
        await pool.query('DELETE FROM Avaliacoes_imagens WHERE AvaliacaoId = ?', [avaliacaoId]);
        await pool.query('DELETE FROM Avaliacoes WHERE id = ?', [avaliacaoId]);

        res.json({ 
            success: true, 
            message: 'Avaliação apagada com sucesso!' 
        });

    } catch (error) {
        console.error("Erro ao apagar avaliação:", error);
        res.status(500).json({ 
            success: false, 
            message: 'Erro interno ao apagar avaliação' 
        });
    }
};

// No avaliacoesController.js, adicione esta função:
exports.exibirAvaliacoesVendedor = async (req, res) => {
  try {
    const usuarioId = req.session.usuario?.id;
    
    if (!usuarioId) {
      return res.redirect('/loginV');
    }

    // Buscar o vendedor pelo ID do usuário
    const vendedor = await VendedorModel.buscarPorUsuarioId(usuarioId);
    
    if (!vendedor) {
      return res.status(404).render('pages/erro', {
        mensagem: 'Vendedor não encontrado',
        usuario: req.session.usuario || null
      });
    }

    // Buscar avaliações por vendedor (você precisa implementar esta função no model)
    const avaliacoesPorProduto = await AvaliacaoModel.buscarPorVendedor(vendedor.id);

    res.render('pages/Conta-vendedor/avaliacoes', {
      usuario: req.session.usuario || null,
      perfil: res.locals.perfil || {},
      avaliacoesPorProduto: avaliacoesPorProduto || [] // Garante que sempre seja um array
    });
  } catch (error) {
    console.error("Erro ao carregar avaliações do vendedor:", error);
    res.status(500).render('pages/erro', {
      mensagem: 'Erro ao carregar avaliações',
      usuario: req.session.usuario || null
    });
  }
};

exports.buscarAvaliacoesPorProduto = async (req, res) => {
  try {
    const produtoId = req.params.produtoId;
    const avaliacoes = await AvaliacaoModel.buscarPorProduto(produtoId);
    const media = await AvaliacaoModel.calcularMedia(produtoId);
    
    res.json({
      success: true,
      data: {
        avaliacoes,
        media: media.media || 0,
        totalAvaliacoes: media.totalAvaliacoes || 0
      }
    });
  } catch (error) {
    console.error("Erro ao buscar avaliações:", error);
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar avaliações'
    });
  }
};
