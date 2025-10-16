const ProdutoModel = require('../models/model-produto');
const VendedorModel = require('../models/model-vendedor');
const pool = require('../../config/pool-conexoes');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
// Funcionalidades de destaque removidas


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
  limits: { fileSize: 5 * 1024 * 1024 } 
});

exports.buscarProdutoPorId = async (req, res) => {
  try {
      const usuarioId = req.session.usuario.id; 
      const vendedor = await VendedorModel.buscarPorUsuarioId(usuarioId);

    if (!vendedor) {
      return res.status(403).json({ 
      success: false, 
      message: 'Vendedor não encontrado para o usuário atual' 
    });
  }

    const produtoId = req.params.id;
    const produto = await ProdutoModel.buscarPorId(produtoId);

   if (!produto || produto.VendedorId !== vendedor.id) {
        return res.status(404).json({
          success: false,
          message: 'Produto não encontrado ou não pertence ao vendedor'
        });
      }

    res.json({
      success: true,
      data: produto
    });
  } catch (error) {
    console.error("Erro ao buscar produto:", error);
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar produto'
    });
  }
};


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




// exports.pesquisarProdutos = async (req, res) => {
//   try {
//     const { search, categoria } = req.query;
    
//     let query = `
//       SELECT p.*, c.TituloCategoria, v.NomeFantasia as NomeVendedor,
//       CAST(p.Valor AS DECIMAL(10,2)) as Valor
//       FROM Produtos p 
//       JOIN Categorias c ON p.CategoriaId = c.id 
//       JOIN Vendedores v ON p.VendedorId = v.id
//       WHERE p.Ativo = 1
//     `;
    
//     let params = [];
    
//     // Filtro por pesquisa
//     if (search) {
//       query += ` AND (p.NomeProduto LIKE ? OR p.DescricaoProduto LIKE ? 
//                 OR c.TituloCategoria LIKE ? OR v.NomeFantasia LIKE ?
//                 OR v.RazaoSocial LIKE ? OR p.id = ?)`;
//       const searchPattern = `%${search}%`;
//       params.push(
//         searchPattern, 
//         searchPattern, 
//         searchPattern, 
//         searchPattern,
//         searchPattern,
//         isNaN(search) ? 0 : parseInt(search)
//       );
//     }
    
//     // Filtro por categoria (seu colega pode usar isso depois)
//     if (categoria) {
//       query += ` AND c.TituloCategoria = ?`;
//       params.push(categoria);
//     }
    
//     query += ` ORDER BY p.DataCadastro DESC`;
    
//     const [produtos] = await pool.query(query, params);
    
//     res.render('pages/produtos', {
//       produtos,
//       searchQuery: search || '',
//       categoriaFiltro: categoria || '',
//       usuario: req.session.usuario || null
//     });
    
//   } catch (error) {
//     console.error("Erro ao pesquisar produtos:", error);
//     res.status(500).render('pages/produtos', {
//       produtos: [],
//       searchQuery: '',
//       categoriaFiltro: '',
//       usuario: req.session.usuario || null,
//       error: 'Erro ao buscar produtos'
//     });
//   }
// };

// exports.pesquisarProdutos = async (req, res) => {
//   try {
//     const { search, categoria } = req.query;
    
//     let query = `
//       SELECT 
//         p.*, 
//         c.TituloCategoria, 
//         v.NomeFantasia as NomeVendedor,
//         CAST(p.Valor AS DECIMAL(10,2)) as Valor,
//         -- Sistema de scoring para ordenação
//         CASE 
//           WHEN (p.DestaqueManual = 1 OR p.DestaquePlano = 1) THEN 100
//           ELSE 0
//         END AS score_prioridade,
//         -- Informações de destaque
//         p.DestaqueManual as DestaqueIndividual,
//         p.DestaquePlano as DestaquePorPlano,
//         -- Verificar se tem plano ativo
//         (SELECT TipoPlano FROM Planosconsumidores 
//          WHERE VendedorId = v.id 
//          AND Ativo = 1 
//          AND DataExpiracao >= CURDATE() 
//          LIMIT 1) as PlanoVendedor
//       FROM Produtos p 
//       JOIN Categorias c ON p.CategoriaId = c.id 
//       JOIN Vendedores v ON p.VendedorId = v.id
//       WHERE p.Ativo = 1
//     `;
    
//     let params = [];
    
//     if (search) {
//       query += ` AND (p.NomeProduto LIKE ? OR p.DescricaoProduto LIKE ?  
//                 OR c.TituloCategoria LIKE ? OR v.NomeFantasia LIKE ?
//                 OR v.RazaoSocial LIKE ? OR p.id = ?)`;
//       const searchPattern = `%${search}%`;
//       params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, isNaN(search) ? 0 : parseInt(search));
//     }
    
//     if (categoria) {
//       query += ` AND c.TituloCategoria = ?`;
//       params.push(categoria);
//     }

//     let orderBy = 'score_prioridade DESC, p.DataCadastro DESC';
//     if (sort) {
//       switch(sort) {
//         case 'menor_preco':
//           orderBy = 'p.Valor ASC';
//           break;
//         case 'maior_preco':
//           orderBy = 'p.Valor DESC';
//           break;
//         case 'mais_vendidos':
//           // Você precisará adicionar um campo de vendas na tabela produtos
//           orderBy = 'p.Vendas DESC';
//           break;
//         case 'relevancia':
//         default:
//           orderBy = 'score_prioridade DESC, p.DataCadastro DESC';
//           break;
//       }
//     }
    
//    query += ` ORDER BY ${orderBy}`;
    
//     const [produtos] = await pool.query(query, params);
    
//     res.render('pages/produtos', {
//       produtos,
//       searchQuery: search || '',
//       categoriaFiltro: categoria || '',
//       sortFiltro: sort || '',
//       usuario: req.session.usuario || null
//     });
    
//   } catch (error) {
//     console.error("Erro ao pesquisar produtos:", error);
//     res.status(500).render('pages/produtos', {
//       produtos: [],
//       searchQuery: '',
//       categoriaFiltro: '',
//       sortFiltro: '',
//       usuario: req.session.usuario || null,
//       error: 'Erro ao buscar produtos'
//     });
//   }
// };

exports.pesquisarProdutos = async (req, res) => {
  try {
    const { search, categoria, sort } = req.query;
    
    let query = `
      SELECT 
        p.*, 
        c.TituloCategoria, 
        v.NomeFantasia as NomeVendedor,
        CAST(p.Valor AS DECIMAL(10,2)) as Valor,
        CASE 
          WHEN p.Peso IS NOT NULL AND p.Peso != '' THEN CONCAT(p.NomeProduto, ' (', p.Peso, ')')
          ELSE p.NomeProduto
        END as NomeProdutoComPeso,
        0 AS score_prioridade
      FROM Produtos p 
      JOIN Categorias c ON p.CategoriaId = c.id 
      JOIN Vendedores v ON p.VendedorId = v.id
      WHERE p.Ativo = 1
    `;
    
    let params = [];
    
    // Filtro por pesquisa
    if (search) {
      query += ` AND (p.NomeProduto LIKE ? OR p.DescricaoProduto LIKE ?  
                OR c.TituloCategoria LIKE ? OR v.NomeFantasia LIKE ?
                OR v.RazaoSocial LIKE ? OR p.id = ?)`;
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, isNaN(search) ? 0 : parseInt(search));
    }
    
    // Filtro por categoria (suporta múltiplas categorias separadas por vírgula)
    if (categoria) {
      const categorias = categoria.split(',');
      if (categorias.length > 0) {
        query += ` AND c.TituloCategoria IN (${categorias.map(() => '?').join(',')})`;
        params.push(...categorias);
      }
    }
    
    // Ordenação
    let orderBy = 'p.DataCadastro DESC';
    if (sort) {
      switch(sort) {
        case 'menor_preco':
          orderBy = 'p.Valor ASC';
          break;
        case 'maior_preco':
          orderBy = 'p.Valor DESC';
          break;
        case 'mais_vendidos':
          orderBy = 'p.DataCadastro DESC'; // Temporário
          break;
        case 'relevancia':
        default:
          orderBy = 'p.DataCadastro DESC';
          break;
      }
    }
    
    query += ` ORDER BY ${orderBy}`;
    
    const [produtos] = await pool.query(query, params);
    
    // Para manter os checkboxes marcados
    let categoriasSelecionadas = [];
    if (categoria) {
      categoriasSelecionadas = categoria.split(',');
    }
    
    res.render('pages/produtos', {
      produtos,
      searchQuery: search || '',
      categoriaFiltro: categoria || '',
      categoriasSelecionadas: categoriasSelecionadas,
      sortFiltro: sort || '',
      usuario: req.session.usuario || null
    });
    
  } catch (error) {
    console.error("Erro ao pesquisar produtos:", error);
    res.status(500).render('pages/produtos', {
      produtos: [],
      searchQuery: '',
      categoriaFiltro: '',
      categoriasSelecionadas: [],
      sortFiltro: '',
      usuario: req.session.usuario || null,
      error: 'Erro ao buscar produtos'
    });
  }
};


// Funcionalidades de destaque de produtos foram removidas



exports.criarProduto = [
  upload.single('imageProduto'),
  async (req, res) => {
    try {
      const usuarioId = req.session.usuario.id;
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
        Peso: req.body.pesoProduto || '',
        CategoriaId: parseInt(req.body.categoriaProduto),
        ImgProduto: null,
        ImgPath: req.file.filename,
        Ativo: req.body.ativoProduto === '1' ? 1 : 0 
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
// exports.atualizarProduto = [
  
//   upload.single('imageProduto'),
//   async (req, res) => {
//     try {
//     // Adicione no início do método atualizarProduto
//     if (req.body._method === 'PUT') {
//        req.method = 'PUT';
//       req.url = req.originalUrl;
//    }
//       // Verifique se o usuário está autenticado como vendedor
//       if (!req.session.usuario || !req.session.usuario.isVendedor) {
//         return res.status(401).json({
//           success: false,
//           message: 'Não autorizado'
//         });
//       }

//       const produtoId = req.params.id;
//       const produto = await ProdutoModel.buscarPorId(produtoId);

//       // Obter o vendedor associado ao usuário
//       const vendedor = await VendedorModel.buscarPorUsuarioId(req.session.usuario.id);

//       // Verifica se o produto pertence ao vendedor
//       if (!produto || produto.VendedorId !== vendedor.id) {
//         return res.status(404).json({
//           success: false,
//           message: 'Produto não encontrado ou não pertence ao vendedor'
//         });
//       }

//       const produtoData = {
//         DescricaoProduto: req.body.descriptionboxProduto,
//         NomeProduto: req.body.nomeProduto,
//         Valor: parseFloat(req.body.precoProduto),
//         CategoriaId: parseInt(req.body.categoriaProduto),
//         ImgProduto: null,
//         ImgPath: req.file.filename
//       };

//       // Atualiza os dados no banco
//       await ProdutoModel.atualizar(produtoId, produtoData);

//       // Remove imagem antiga se nova imagem for enviada
//       if (req.file && produto.ImgPath) {
//         const caminhoAntigo = path.join(__dirname, '../../public/imagens/produtos', produto.ImgPath);
//         if (fs.existsSync(caminhoAntigo)) {
//           fs.unlinkSync(caminhoAntigo);
//         }
//       }

//       const produtoAtualizado = await ProdutoModel.buscarPorId(produtoId);

//       res.json({
//         success: true,
//         message: 'Produto atualizado com sucesso!',
//         data: produtoAtualizado
//       });
//     } catch (error) {
//       console.error("Erro ao atualizar produto:", error);

//       // Se ocorreu erro e uma nova imagem foi enviada, remove ela
//       if (req.file) {
//         const caminhoNovo = path.join(__dirname, '../../public/imagens/produtos', req.file.filename);
//         if (fs.existsSync(caminhoNovo)) {
//           fs.unlinkSync(caminhoNovo);
//         }
//       }

//       res.status(500).json({
//         success: false,
//         message: 'Erro ao atualizar produto'
//       });
//     }
//   }
// ];

exports.atualizarProduto = [
  upload.single('imageProduto'),
  async (req, res) => {
    try {
      if (req.body._method === 'PUT') {
        req.method = 'PUT';
        req.url = req.originalUrl;
      }

      if (!req.session.usuario || !req.session.usuario.isVendedor) {
        return res.status(401).json({
          success: false,
          message: 'Não autorizado'
        });
      }

      const produtoId = req.params.id;
      const produto = await ProdutoModel.buscarPorId(produtoId);
      const vendedor = await VendedorModel.buscarPorUsuarioId(req.session.usuario.id);

      if (!produto || produto.VendedorId !== vendedor.id) {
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
        Quantidade: parseInt(req.body.quantityProduto) || 0,
        Peso: req.body.pesoProduto || '',
        Ativo: req.body.ativoProduto === 'on' ? 1 : 0,
        ImgProduto: null
      };

     
      if (req.file) {
        produtoData.ImgPath = req.file.filename;
      } else {
        produtoData.ImgPath = produto.ImgPath;
      }

     
      await ProdutoModel.atualizar(produtoId, produtoData);

     
      if (req.file && produto.ImgPath) {
        const caminhoAntigo = path.join(__dirname, '../../public/imagens/produtos', produto.ImgPath);
        if (fs.existsSync(caminhoAntigo)) {
          fs.unlinkSync(caminhoAntigo);
        }
      }

      const produtoAtualizado = await ProdutoModel.buscarPorId(produtoId);

      res.json({
        success: true,
        message: 'Produto atualizado com sucesso!',
        data: produtoAtualizado
      });
    } catch (error) {
      console.error("Erro ao atualizar produto:", error);

      if (req.file) {
        const caminhoNovo = path.join(__dirname, '../../public/imagens/produtos', req.file.filename);
        if (fs.existsSync(caminhoNovo)) {
          fs.unlinkSync(caminhoNovo);
        }
      }

      res.status(500).json({
        success: false,
        message: 'Erro ao atualizar produto'
      });
    }
  }
];

exports.deletarProduto = async (req, res) => {
  try {
    
    if (!req.session.usuario || !req.session.usuario.isVendedor) {
      return res.status(401).json({ 
        success: false, 
        message: 'Não autorizado' 
      });
    }

    const produtoId = req.params.id;
    const produto = await ProdutoModel.buscarPorId(produtoId);

    
    const vendedor = await VendedorModel.buscarPorUsuarioId(req.session.usuario.id);
    

    if (!produto || produto.VendedorId !== vendedor.id) {
      return res.status(404).json({ 
        success: false, 
        message: 'Produto não encontrado ou não pertence ao vendedor' 
      });
    }

    await ProdutoModel.deletar(produtoId);
    
    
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

// Adicione esta função ao produtosController.js
exports.buscarProdutosPorVendedor = async (req, res) => {
  try {
    const vendedorId = req.params.vendedorId;
    const produtoAtualId = req.query.excluir; // ID do produto atual para excluir da lista
    
    let query = `
      SELECT 
        p.*, 
        c.TituloCategoria,
        v.NomeFantasia,
        CAST(p.Valor AS DECIMAL(10,2)) as Valor,
        CASE 
          WHEN p.Peso IS NOT NULL AND p.Peso != '' THEN CONCAT(p.NomeProduto, ' (', p.Peso, ')')
          ELSE p.NomeProduto
        END as NomeProdutoComPeso
      FROM Produtos p 
      JOIN Categorias c ON p.CategoriaId = c.id 
      JOIN Vendedores v ON p.VendedorId = v.id
      WHERE p.VendedorId = ? AND p.Ativo = 1
    `;
    
    let params = [vendedorId];
    
    if (produtoAtualId) {
      query += ` AND p.id != ?`;
      params.push(produtoAtualId);
    }
    
    query += ` ORDER BY p.DataCadastro DESC LIMIT 12`;
    
    const [produtos] = await pool.query(query, params);
    
    res.json({
      success: true,
      data: produtos
    });
  } catch (error) {
    console.error("Erro ao buscar produtos do vendedor:", error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro ao buscar produtos do vendedor' 
    });
  }
};


exports.getHome = async (req, res) => {
  try {
    // Produtos em destaque (baseado em valor)
    const [destaques] = await pool.query(`
      SELECT p.*, v.NomeFantasia,
      CASE 
        WHEN p.Peso IS NOT NULL AND p.Peso != '' THEN CONCAT(p.NomeProduto, ' (', p.Peso, ')')
        ELSE p.NomeProduto
      END as NomeProdutoComPeso
      FROM Produtos p 
      JOIN Vendedores v ON p.VendedorId = v.id
      WHERE p.Ativo = 1 
      ORDER BY p.Valor DESC 
      LIMIT 10
    `);

    // Produtos Recentes
    const [recentes] = await pool.query(`
      SELECT p.*, v.NomeFantasia,
      CASE 
        WHEN p.Peso IS NOT NULL AND p.Peso != '' THEN CONCAT(p.NomeProduto, ' (', p.Peso, ')')
        ELSE p.NomeProduto
      END as NomeProdutoComPeso
      FROM Produtos p 
      JOIN Vendedores v ON p.VendedorId = v.id
      WHERE p.Ativo = 1 
      ORDER BY p.DataCadastro DESC 
      LIMIT 10
    `);

    // Top 3 Vendedores com melhores notas
    const topVendedores = await VendedorModel.buscarTop3Vendedores();

    // Produtos por Categoria (buscar categorias dinamicamente)
      const [categorias] = await pool.query(`
      SELECT id, TituloCategoria FROM Categorias
    `);

    // Buscar produtos para cada categoria
    const produtosPorCategoria = {};
    
    for (const categoria of categorias) {
      const [produtos] = await pool.query(`
        SELECT p.*, v.NomeFantasia,
        CASE 
          WHEN p.Peso IS NOT NULL AND p.Peso != '' THEN CONCAT(p.NomeProduto, ' (', p.Peso, ')')
          ELSE p.NomeProduto
        END as NomeProdutoComPeso
        FROM Produtos p 
        JOIN Vendedores v ON p.VendedorId = v.id
        WHERE p.CategoriaId = ? 
        AND p.Ativo = 1 
        ORDER BY p.DataCadastro DESC 
        LIMIT 10
      `, [categoria.id]);
      
      produtosPorCategoria[categoria.TituloCategoria] = produtos;
    }

    res.render('pages/home', {
      produtosDestaques: destaques,
      produtosRecentes: recentes,
      topVendedores: topVendedores,
      categorias: categorias,
      produtosPorCategoria: produtosPorCategoria || {},
      usuario: req.session.usuario || null
    });

  } catch (error) {
    console.error("Erro ao buscar dados da home:", error);
    res.render('pages/home', {
      produtosDestaques: [],
      produtosRecentes: [],
      topVendedores: [],
      categorias: [],
      produtosPorCategoria: {},
      usuario: req.session.usuario || null
    });
  }
};


exports.uploadMiddleware = upload.single('imageProduto'); 