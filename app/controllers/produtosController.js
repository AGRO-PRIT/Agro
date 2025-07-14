const ProdutoModel = require('../models/model-produto');
const VendedorModel = require('../models/model-vendedor');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

// Configuração do Multer para upload de imagens
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../public/imagens/produtos');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'produto-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Por favor, envie apenas imagens (jpeg, png, etc.)'), false);
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 } // Limite de 5MB
});

// // Middleware para verificar se o usuário é vendedor
// const isVendedor = (req, res, next) => {
//   if (!req.user || !req.user.VendedorId) {
//     return res.status(403).json({ 
//       success: false,
//       message: 'Acesso negado. Somente vendedores podem realizar esta ação.' 
//     });
//   }
//   next();
// };

// Listar produtos do vendedor
exports.listarProdutos = async (req, res) => {
  try {
    const produtos = await ProdutoModel.buscarPorVendedor(req.user.VendedorId);
    res.json({ success: true, data: produtos });
  } catch (error) {
    console.error("Erro ao listar produtos:", error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro ao listar produtos' 
    });
  }
};

// Obter categorias
exports.listarCategorias = async (req, res) => {
  try {
    const categorias = await ProdutoModel.listarCategorias();
    res.json({ success: true, data: categorias });
  } catch (error) {
    console.error("Erro ao listar categorias:", error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro ao listar categorias' 
    });
  }
};

// exports.criarProduto = [
//   isVendedor,
//   upload.single('imageProduto'),
//   async (req, res) => {
//     try {
//       if (!req.file) {
//         return res.status(400).json({ 
//           success: false, 
//           message: 'Imagem do produto é obrigatória' 
//         });
//       }

//       // Decida como armazenar (pasta ou banco)
//       const armazenarNoBanco = false; // ou true, conforme sua preferência
      
//       let produtoData;
//       if (armazenarNoBanco) {
//         // Converter imagem para buffer
//         const imagemBuffer = fs.readFileSync(req.file.path);
//         produtoData = {
//           VendedorId: req.user.VendedorId,
//           DescricaoProduto: req.body.descriptionboxProduto,
//           NomeProduto: req.body.nomeProduto,
//           Valor: parseFloat(req.body.precoProduto),
//           CategoriaId: parseInt(req.body.categoriaProduto),
//           ImgProduto: imagemBuffer,
//           ImgPath: null
//         };
//         // Remove a imagem temporária
//         fs.unlinkSync(req.file.path);
//       } else {
//         produtoData = {
//           VendedorId: req.user.VendedorId,
//           DescricaoProduto: req.body.descriptionboxProduto,
//           NomeProduto: req.body.nomeProduto,
//           Valor: parseFloat(req.body.precoProduto),
//           CategoriaId: parseInt(req.body.categoriaProduto),
//           ImgProduto: null,
//           ImgPath: req.file.filename
//         };
//       }

//       const produtoId = await ProdutoModel.criar(produtoData);
//       const novoProduto = await ProdutoModel.buscarPorId(produtoId);

//       res.status(201).json({ 
//         success: true, 
//         message: 'Produto cadastrado com sucesso!',
//         data: novoProduto
//       });
//     } catch (error) {
//       console.error("Erro ao criar produto:", error);
//       if (req.file) {
//         fs.unlinkSync(req.file.path);
//       }
//       res.status(500).json({ 
//         success: false, 
//         message: 'Erro ao criar produto' 
//       });
//     }
//   }
// ];


exports.criarProduto = [
  upload.single('imageProduto'),
  async (req, res) => {
    try {
      const usuarioId = req.session.usuario.id; // ou req.user.id, conforme sua sessão
      const vendedor = await VendedorModel.buscarPorUsuarioId(usuarioId);
    if (!vendedor) {
      return res.status(403).json({ 
      success: false, 
      message: 'Vendedor não encontrado para o usuário atual' 
    });
  }

      if (!req.file) {
        return res.status(400).json({ 
          success: false, 
          message: 'Imagem do produto é obrigatória' 
        });
      }

      const produtoData = {
       VendedorId: vendedor.id, 
        DescricaoProduto: req.body.descriptionboxProduto,
        NomeProduto: req.body.nomeProduto,
        Valor: parseFloat(req.body.precoProduto),
        Quantidade: parseInt(req.body.quantityProduto) || 0,
        CategoriaId: parseInt(req.body.categoriaProduto),
        ImgProduto: null,
        ImgPath: req.file.filename
      };

      const produtoId = await ProdutoModel.criar(produtoData);
      const novoProduto = await ProdutoModel.buscarPorId(produtoId);

      res.status(201).json({ 
        success: true, 
        message: 'Produto cadastrado com sucesso!',
        data: novoProduto
      });
    } catch (error) {
      console.error("Erro ao criar produto:", error);
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      res.status(500).json({ 
        success: false, 
        message: 'Erro ao criar produto' 
      });
    }
  }
];


// Atualizar produto
exports.atualizarProduto = [
  upload.single('imageProduto'),
  async (req, res) => {
    try {
      const produtoId = req.params.id;
      const produtoAtual = await ProdutoModel.buscarPorId(produtoId);

      // Verifica se o produto pertence ao vendedor
      if (!produtoAtual || produtoAtual.VendedorId !== req.user.VendedorId) {
        return res.status(404).json({ 
          success: false, 
          message: 'Produto não encontrado ou não pertence ao vendedor' 
        });
      }

      const produtoData = {
        DescricaoProduto: req.body.descriptionboxProduto,
        NomeProduto: req.body.nomeProduto,
        Valor: parseFloat(req.body.precoProduto),
        CategoriaId: parseInt(req.body.categoriaProduto),
        ImgProduto: req.file ? req.file.filename : null
      };

      await ProdutoModel.atualizar(produtoId, produtoData);

      // Remove a imagem antiga se uma nova foi enviada
      if (req.file && produtoAtual.ImgProduto) {
        fs.unlinkSync(path.join(__dirname, '../../public/imagens/produtos', produtoAtual.ImgProduto));
      }

      const produtoAtualizado = await ProdutoModel.buscarPorId(produtoId);

      res.json({ 
        success: true, 
        message: 'Produto atualizado com sucesso!',
        data: produtoAtualizado
      });
    } catch (error) {
      console.error("Erro ao atualizar produto:", error);
      
      // Remove a nova imagem se houve erro
      if (req.file) {
        fs.unlinkSync(path.join(__dirname, '../../public/imagens/produtos', req.file.filename));
      }

      res.status(500).json({ 
        success: false, 
        message: 'Erro ao atualizar produto' 
      });
    }
  }
];

// Deletar produto
// produtosController.js
// exports.deletarProduto = [
//   async (req, res) => {
//     try {
//       const produtoId = req.params.id;
//       const produto = await ProdutoModel.buscarPorId(produtoId);

//       if (!produto || produto.VendedorId !== req.user.VendedorId) {
//         return res.status(404).json({ 
//           success: false, 
//           message: 'Produto não encontrado ou não pertence ao vendedor' 
//         });
//       }

//       await ProdutoModel.deletar(produtoId);

//       // Remove a imagem associada se estiver na pasta
//       if (produto.tipo_imagem === 'pasta' && produto.ImgPath) {
//         removeImg('imagens/produtos/' + produto.ImgPath);
//       }

//       res.json({ 
//         success: true, 
//         message: 'Produto deletado com sucesso!' 
//       });
//     } catch (error) {
//       console.error("Erro ao deletar produto:", error);
//       res.status(500).json({ 
//         success: false, 
//         message: 'Erro ao deletar produto' 
//       });
//     }
//   }
// ];

exports.deletarProduto = async (req, res) => {
  try {
    // Verifique se o usuário está autenticado como vendedor
    if (!req.session.usuario || !req.session.usuario.isVendedor) {
      return res.status(401).json({ 
        success: false, 
        message: 'Não autorizado' 
      });
    }

    const produtoId = req.params.id;
    const produto = await ProdutoModel.buscarPorId(produtoId);

    // Obter o vendedor associado ao usuário
    const vendedor = await VendedorModel.buscarPorUsuarioId(req.session.usuario.id);
    
    // Verifique se o produto existe e pertence ao vendedor
    if (!produto || produto.VendedorId !== vendedor.id) {
      return res.status(404).json({ 
        success: false, 
        message: 'Produto não encontrado ou não pertence ao vendedor' 
      });
    }

    await ProdutoModel.deletar(produtoId);
    
    // Remover a imagem se existir
    if (produto.ImgPath) {
      const fs = require('fs');
      const path = require('path');
      const imagePath = path.join(__dirname, '../../public/imagens/produtos', produto.ImgPath);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    res.json({ success: true, message: 'Produto excluído com sucesso' });

  } catch (error) {
    console.error("Erro ao deletar produto:", error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro interno no servidor' 
    });
  }
};

// Middleware para upload de imagem (exportado para uso nas rotas)
exports.uploadMiddleware = upload.single('imageProduto');