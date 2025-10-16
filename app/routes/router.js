const enderecosController = require("../controllers/enderecosController");
var express = require('express');
var router = express.Router();
const path = require('path');
const fs = require('fs');
const guestMiddleware = require('../middlewares/guestMiddleware');
const autenticar = require('../models/autenticator-middleware');
const { verificarAdmin, bloquearUsuarioComum } = require('../middlewares/adminMiddleware');
const usuariosController = require("../controllers/usuariosController");
const vendedoresController = require("../controllers/vendedoresController")
const clientesController = require("../controllers/clientesController")
const carrinhoController = require("../controllers/carrinhoController")
const produtosController = require('../controllers/produtosController');
const ProdutoModel = require('../models/model-produto');
const VendedorModel = require('../models/model-vendedor');
const perfilController = require('../controllers/perfilController');
const PerfilModel = require('../models/model-perfil');
const checkoutController = require('../controllers/checkoutController');
const MercadoPagoController = require('../controllers/mercadoPagoController');
const pedidosController = require('../controllers/pedidosController');
const planosController = require('../controllers/planosController');
const AvaliacaoModel = require('../models/model-avaliacao');
const avaliacoesController = require('../controllers/avaliacoesController');
const vendasController = require('../controllers/vendasController');
const perfilVendedorController = require('../controllers/perfilVendedorController');
const admController = require('../controllers/admController');
const eventoController = require('../controllers/eventoController');
const notificacoesController = require('../controllers/notificacoesController');
const pagamentoPlanoController = require('../controllers/pagamentoPlanoController');

// Middleware para verificar se o usuário está autenticado
// function verificarAutenticacao(req, res, next) {
//   if (req.session && req.session.usuario) {
//     return next();
//   }
//   res.redirect("/login");
// }




function verificarCliente(req, res, next) {
    
    if (req.session.usuario && req.session.usuario.isCliente) {
        return next();
    }
    res.redirect("/login");
}


function verificarVendedor(req, res, next) {
    if (req.session.usuario && req.session.usuario.isVendedor) {
        return next();
    }
    res.redirect("/loginV");
}


function verificarUsuario(req, res, next) {
    if (req.session.usuario && (req.session.usuario.isVendedor || req.session.usuario.isCliente)) {
        return next();
    }
    res.redirect("/contaEscolha");
}


// Middleware para adicionar usuário às variáveis locais
// router.use((req, res, next) => {
//   res.locals.usuario = req.session.usuario || null;
//   next();
// });

router.use(async (req, res, next) => {
  res.locals.usuario = req.session.usuario || null;

  if (req.session.usuario) {
    try {
      const perfil = await PerfilModel.buscarPorUsuarioId(req.session.usuario.id);
      res.locals.perfil = perfil || {};
    } catch (err) {
      console.error("Erro ao buscar perfil:", err);
      res.locals.perfil = {};
    }
  } else {
    res.locals.perfil = {};
  }

  next();
});

// Rota para servir o arquivo JavaScript
router.get('/js/menuMobile.js', (req, res) => {
    res.sendFile(path.join(__dirname, '../app/public/js/menuMobile.js'));
});


 router.get('/teste', function(req, res) {
     res.render('pages/teste');
});

router.get('/carrinho', carrinhoController.listarcarrinho);

/* Pagina Nav*/
router.get('/', produtosController.getHome);

router.get('/carrinho', function(req, res) {
    res.render('pages/carrinho');
});

/* subnav */
router.get('/home', produtosController.getHome);

// REMOVIDO: Rota duplicada para /cadastre-se

// router.get('/cadastre-seV', function(req, res) {
//     res.render('pages/cadastre-seV');
// });

// // REMOVIDO: Rota duplicada para /login

// router.get('/loginV', function(req, res) {
//     res.render('pages/loginV');
// });

// router.post('/loginV', function(req, res) {
//     res.redirect('/loginV');
// });

/* menudropDown */
// router.get('/produtos', function(req, res) {
//     res.render('pages/produtos');
// });



router.get('/box', function(req, res) {
    res.render('pages/box');
});

router.get('/premium', planosController.exibirPaginaPremium);

router.get('/eventos', eventoController.listarEventosPublicos);

router.get('/evento1', function(req, res) {
    res.render('pages/evento1');
});

router.get('/evento2/:id', eventoController.exibirDetalhesEvento);
router.get('/evento/:id', eventoController.exibirDetalhesEvento);

/* BOX */
router.get('/faca-box', function(req, res) {
    res.render('pages/faca-box');
});

router.get('/faca-box2', function(req, res) {
    res.render('pages/faca-box2');
});

router.get('/faca-box3', function(req, res) {
    res.render('pages/faca-box3');
});

router.get('/faca-box4', function(req, res) {
    res.render('pages/faca-box4');
});
router.get('/faca-box5', function(req, res) {
    res.render('pages/faca-box5');
});


/* menudropDown sub */
router.get('/legumes', function(req, res) {
    res.render('pages/legumes');
});

router.get('/verduras', function(req, res) {
    res.render('pages/verduras');
});

router.get('/frutas', function(req, res) {
    res.render('pages/frutas');
});

router.get('/cereais', function(req, res) {
    res.render('pages/cereais');
});

router.get('/laticionios', function(req, res) {
    res.render('pages/laticionios');
});

router.get('/suplemetos', function(req, res) {
    res.render('pages/suplemetos');
});

router.get('/graos', function(req, res) {
    res.render('pages/graos');
});

router.get('/chas', function(req, res) {
    res.render('pages/chas');
});

router.get('/proteinas', function(req, res) {
    res.render('pages/proteinas');
});

/* PERFIL*/  /* VENDEDOR!*/
// router.get('/contaVendedor', function(req, res) {
//     res.render('pages/Conta-vendedor/contaVendedor');
// });

// router.post('/contaVendedor', function(req, res) {
//     res.redirect('/contaVendedor');
// });

// router.get('/avaliacoes', function(req, res) {
//     res.render('pages/Conta-vendedor/avaliacoes'); 
// });


// router.get('/produtosContaV', function(req, res) {
//     res.render('pages/Conta-vendedor/produtosContaV'); 
// });



router.get('/produtosContaV', verificarVendedor, async (req, res) => {
    try {
        // const vendedorId = req.session.usuario.id; // ou .VendedorId, depende de como está na sessão
        // Exemplo fictício para pegar vendedorId a partir de usuarioId
const vendedor = await VendedorModel.buscarPorUsuarioId(req.session.usuario.id);
const vendedorId = vendedor.id;

        const produtos = await ProdutoModel.buscarPorVendedor(vendedorId);
        const categorias = await ProdutoModel.listarCategorias();

        res.render('pages/Conta-vendedor/produtosContaV', {
            produtos,
            categorias
        });
    } catch (error) {
        console.error('Erro ao carregar produtos e categorias:', error);
        res.status(500).send('Erro interno ao carregar a página');
    }
});

router.post('/perfil/remover-foto', verificarVendedor, async (req, res) => {
  try {
    const usuarioId = req.session.usuario.id;
    const perfil = await PerfilModel.buscarPorUsuarioId(usuarioId);
    
    if (perfil?.ImgPathPerfil) {
      // Remove o arquivo físico
      const caminho = path.join(__dirname, '../public/imagens/perfil', perfil.ImgPathPerfil);
      if (fs.existsSync(caminho)) {
        fs.unlinkSync(caminho);
      }
      
      // Atualiza no banco
      await PerfilModel.criarOuAtualizar({
        UsuarioId: usuarioId,
        ImgPathPerfil: null
      });
    }
    
    res.json({ success: true, message: 'Foto removida com sucesso' });
  } catch (error) {
    console.error("Erro ao remover foto:", error);
    res.status(500).json({ success: false, message: 'Erro ao remover foto' });
  }
});

// vendas!

router.get('/vendas', verificarVendedor, vendasController.listarPreparar);
router.get('/enviar', verificarVendedor, vendasController.listarEnviar);
router.get('/emtransito', verificarVendedor, vendasController.listarEmTransito);
router.get('/concluido', verificarVendedor, vendasController.listarConcluido);

// API para atualizar status
router.post('/pedido/:pedidoId/status', verificarVendedor, vendasController.atualizarStatus);

// API para contador de pedidos
router.get('/api/vendas/contador', verificarVendedor, vendasController.contadorPedidos);


/* CONSUMIDOR!*/
router.get('/contaEscolha', function(req, res) {
    res.render('pages/contaEscolha');
});

router.get('/detalhesVendedor', function(req, res) {
    res.render('pages/detalhesVendedor');
});

// REMOVIDO: Rota duplicada para /contaConsumidor

// router.get('/pedidos', function(req, res) {
//     res.render('pages/Conta-consumidor/Status-pedidos/pedidos'); 
// });

router.get('/cartoes', function(req, res) {
    res.render('pages/Conta-consumidor/cartoes'); 
});

// router.get('/enderecos', function(req, res) {
//     res.render('pages/Conta-consumidor/enderecos'); 
// });



// // pedidos
// router.get('/aPagar', function(req, res) {
//     res.render('pages/Conta-consumidor/Status-pedidos/aPagar');
// });

// router.get('/cancelado', function(req, res) {
//     res.render('pages/Conta-consumidor/Status-pedidos/cancelado');
// });

// router.get('/emAndamento', function(req, res) {
//     res.render('pages/Conta-consumidor/Status-pedidos/emAndamento');
// });

// router.get('/tudo', function(req, res) {
//     res.render('pages/Conta-consumidor/Status-pedidos/tudo');
// });

// router.get('/finalizado', function(req, res) {
//     res.render('pages/Conta-consumidor/Status-pedidos/finalizado');
// });


/* Produto */
router.get('/produto', function(req, res) {
    res.render('pages/produto');
});

/* Evento */
router.get('/evento', function(req, res) {
    res.render('pages/evento');
});

/* notificações */
router.get('/notificacoes', verificarUsuario, notificacoesController.exibirNotificacoes);
router.post('/notificacoes/:id/status', verificarUsuario, notificacoesController.alternarStatus);
router.get('/api/notificacoes/nao-lidas', verificarUsuario, notificacoesController.contarNaoLidas);
router.get('/api/notificacoes/ultimas', verificarUsuario, notificacoesController.buscarUltimas);

/* Sobre Nós */
router.get('/sobre', function(req, res) {
    res.render('pages/sobre');
});

/* Vendedor Perfil para ver*/
router.get('/vendedor', function(req, res) {
    res.render('pages/vendedor');
});

// ADM


/* Home */
router.get('/homeADM', verificarAdmin, admController.inicio);

/* Ganhos */
router.get('/ganhosV', function(req, res) {
    res.render('pages/ganhosV');
});


// carrinho
// router.get('/finalizar-carrinho-endereco', function(req, res) {
//     res.render('pages/finalizar-carrinho-endereco');
// });

// No router.js, substitua a rota complexa por:
router.get('/finalizar-carrinho-endereco', checkoutController.selecionarEndereco);

router.get('/finalizar-carrinho-endereco', checkoutController.selecionarEndereco);
// router.post('/finalizar-carrinho-endereco', checkoutController.processarEndereco);
// router.get('/finalizar-carrinho-pagamento', checkoutController.selecionarPagamento);


router.get('/finalizar-carrinho-cartao', function(req, res) {
    res.render('pages/finalizar-carrinho-cartao');
});

router.post('/finalizar-carrinho-endereco', function(req, res) {
    res.redirect('/finalizar-carrinho-endereco');
});

// CORRIGIDO: Adicionada a barra no início do caminho
router.post('/finalizar-carrinho-cartao', function(req, res) {
    res.redirect('/finalizar-carrinho-cartao');
});



router.get('/cadastre-se', (req, res) => {
  res.render("pages/cadastre-se", { 
  dados: {},
  erro: {}
});
});


router.get('/cadastre-seV', (req, res) => {
    res.render("pages/cadastre-seV", {
        dados: {},
        erro: {}
    });
});


router.post('/cadastrarVendedor', vendedoresController.regrasValidacao, vendedoresController.cadastrarVendedor);

router.post('/cadastrar', clientesController.regrasValidacao, clientesController.cadastrarCliente);


router.get('/loginV', (req, res) => {
    res.render("pages/loginV", {
        dados: {},
        erro: {},
        sucesso: req.flash('sucesso') || null
    });
});


router.get("/login", (req, res) => {
    res.render("pages/login", {
        dados: {},
        erro: {},
        sucesso: req.flash('sucesso') || null
    });
});

router.post('/loginV', vendedoresController.autenticarVendedor);


router.post("/login", clientesController.autenticarCliente);


// router.get("/contaVendedor", verificarVendedor, (req, res) => {
//     res.render("pages/Conta-vendedor/contaVendedor");
// });

router.get("/contaVendedor", verificarVendedor, async (req, res) => {
    try {
        const perfil = await PerfilModel.buscarPorUsuarioId(req.session.usuario.id);
        
        res.render("pages/Conta-vendedor/contaVendedor", {
            usuario: req.session.usuario,
            perfil: perfil || {} // Passa um objeto vazio se não houver perfil
        });
    } catch (error) {
        console.error("Erro ao carregar perfil:", error);
        res.render("pages/Conta-vendedor/contaVendedor", {
            usuario: req.session.usuario,
            perfil: {}
        });
    }
});

router.get("/contaConsumidor", verificarCliente, perfilController.exibirPerfil);


// Rota de logout
router.get("/logout", usuariosController.logout);
router.post("/logout", usuariosController.logout);


//editar
router.get('/configuracoesV', function(req, res) {
    res.render('pages/Conta-vendedor/configuracoesV', {
        dados: {},
        erros: {},
        sucesso: req.flash('sucesso') || null
    });
});

router.get('/configuracoes', function(req, res) {
    res.render('pages/Conta-consumidor/configuracoes', {
        dados: {},
        erros: {},
        sucesso: req.flash('sucesso') || null
    });
});

// Para cliente




// router.delete('/produtosContaV', 
//   verificarVendedor, // Middleware que verifica se o usuário é vendedor
//   produtosController.deletarProduto
// );

// NO router.js - ADICIONE ESTA ROTA:
// router.get('/produto/:id', async (req, res) => {
//     try {
//         const produto = await ProdutoModel.buscarPorId(req.params.id);
//         const produtosMesmoVendedor = await ProdutoModel.buscarPorVendedor(produto.VendedorId);
        
//         res.render('pages/produto', {
//             produto: produto,
//             produtosMesmoVendedor: produtosMesmoVendedor,
//             usuario: req.session.usuario || null
//         });
//     } catch (error) {
//         res.status(500).render('pages/erro', { mensagem: 'Erro ao carregar produto' });
//     }
// });

router.get('/produto/:id', async (req, res) => {
    try {
        const produto = await ProdutoModel.buscarPorId(req.params.id);
        const produtosMesmoVendedor = await ProdutoModel.buscarPorVendedor(produto.VendedorId);
        
        // Buscar avaliações do produto
        const avaliacoes = await AvaliacaoModel.buscarPorProduto(req.params.id);
        const mediaAvaliacoes = await AvaliacaoModel.calcularMedia(req.params.id);
        
let mediaFinal;
let totalAvaliacoes = mediaAvaliacoes.totalAvaliacoes;

if (!totalAvaliacoes || totalAvaliacoes === 0) {
    // Nenhuma avaliação → começa com 5
    mediaFinal = 5.0;
    totalAvaliacoes = 0;
} else {
    // Ajusta a média simulando que existe uma avaliação de 5
    mediaFinal = ((mediaAvaliacoes.media * totalAvaliacoes) + 5) / (totalAvaliacoes + 1);
}

    
res.render('pages/produto', {
    produto: produto,
    produtosMesmoVendedor: produtosMesmoVendedor,
    avaliacoes: avaliacoes,
    mediaAvaliacoes: mediaFinal, 
    totalAvaliacoes: totalAvaliacoes,
    usuario: req.session.usuario || null
});
    } catch (error) {
        console.error("Erro ao carregar produto:", error);
        res.status(500).render('pages/erro', { 
            mensagem: 'Erro ao carregar produto',
            usuario: req.session.usuario || null
        });
    }
});


router.get('/avaliacoes', verificarVendedor, avaliacoesController.exibirAvaliacoesVendedor);


router.post('/avaliacao/criar', avaliacoesController.criarAvaliacao);

// Rota para apagar avaliação
router.delete('/avaliacao/apagar/:id', avaliacoesController.apagarAvaliacao);


// E adicione esta rota para API:
router.get('/api/avaliacoes/produto/:produtoId', avaliacoesController.buscarAvaliacoesPorProduto);

router.get('/imagem-produto/:id', async (req, res) => {
  try {
    const produto = await ProdutoModel.buscarPorId(req.params.id);
    
    
    if (!produto) {
      return res.status(404).send('Produto não encontrado');
    }

    if (produto.tipo_imagem === 'banco' && produto.ImgProduto) {
      res.writeHead(200, {
        'Content-Type': 'image/jpeg',
        'Content-Length': produto.ImgProduto.length
      });
      
      return res.end(produto.ImgProduto);
    } else if (produto.tipo_imagem === 'pasta' && produto.ImgPath) {
      return res.sendFile(path.join(__dirname, '../public/imagens/produtos', produto.ImgPath));
    } else {
      // Imagem padrão se não houver imagem
      return res.sendFile(path.join(__dirname, '../public/imagens/sem-imagem.jpg'));
    }
  } catch (error) {
    console.error('Erro ao buscar imagem:', error);
    res.status(500).send('Erro ao buscar imagem');
  }
});

// router.post('/produtosContaV', 
//     produtosController.uploadMiddleware, 
//     produtosController.criarProduto
// );

router.post('/produtosContaV', produtosController.criarProduto);


router.get('/produtosContaV', verificarVendedor, async (req, res) => {
    try {
        // const vendedorId = req.session.usuario.id; // ou .VendedorId, depende de como está na sessão
        // Exemplo fictício para pegar vendedorId a partir de usuarioId
const vendedor = await VendedorModel.buscarPorUsuarioId(req.session.usuario.id);
const vendedorId = vendedor.id;

        const produtos = await ProdutoModel.buscarPorVendedor(vendedorId);
        const categorias = await ProdutoModel.listarCategorias();

        res.render('pages/Conta-vendedor/produtosContaV', {
            produtos,
            categorias
        });
    } catch (error) {
        console.error('Erro ao carregar produtos e categorias:', error);
        res.status(500).send('Erro interno ao carregar a página');
    }
});

// router.get('/produtosContaV/:id', 
//     // isAuthenticated, // se quiser
//     produtosController.buscarProdutoPorId
// );



// Endereços
// router.get('/enderecos', verificarCliente, enderecosController.exibirEnderecos);





router.get('/email-nao-verificado', (req, res) => {
    res.render('pages/email-nao-verificado', {
        email: req.query.email || '',
        erros: [],
        sucesso: req.query.sucesso || null,
        dadosNotificacao: null
    });
});


router.get('/configuracoesV', vendedoresController.exibirConfiguracoes);

router.get('/configuracoesV', verificarVendedor, vendedoresController.exibirConfiguracoes);
router.post('/vendedores/editar/:id', 
    verificarVendedor,
    vendedoresController.regrasValidacaoEdicao,
    vendedoresController.editarVendedor
);

router.get('/configuracoes', clientesController.exibirConfiguracoes);

router.get('/configuracoes', verificarCliente, clientesController.exibirConfiguracoes);

router.post('/clientes/editar/:id', 
    verificarCliente,
    clientesController.regrasValidacaoEdicao,
    clientesController.editarCliente
);



router.get('/categorias', 
  produtosController.listarCategorias
);



router.put('/produtosContaV/:id',

  produtosController.atualizarProduto
);



router.put('/vendedores/editar/:id', 
    verificarVendedor,
    vendedoresController.regrasValidacaoEdicao,
    vendedoresController.editarVendedor
);

router.put('/clientes/editar/:id', 
    verificarCliente,
    clientesController.regrasValidacaoEdicao,
    clientesController.editarCliente
);

router.get('/perfil', perfilController.buscarPerfil);
router.post('/perfil', perfilController.atualizarPerfil);
router.get("/contaConsumidor", verificarCliente, perfilController.exibirPerfil);

router.get('/imagens/perfil/:filename', (req, res) => {
    const filePath = path.join(__dirname, '../public/imagens/perfil', req.params.filename);
    res.sendFile(filePath, (err) => {
        if (err) {
            console.error('Erro ao enviar imagem:', err);
            res.status(404).send('Imagem não encontrada');
        }
    });
});

// router.get('/enderecos', verificarCliente, enderecosController.exibirEnderecos, (req, res) => {
//     res.render('pages/Conta-consumidor/enderecos', {
//         endereco: null,
//         erros: null,
//         sucesso: req.flash('sucesso') || null
//     });
// });


// Configuração para armazenar na pasta /app/public/images/perfil/
// const uploadFile = require('./util/uploader')("app/public/images/perfil/");

// // router.get("/perfil", verificaUsuAutorizado([1, 2, 3], 'pages/restrito'), 
// //     async function (req, res) {
// //         usuarioController.mostrarPerfil(req, res);
// //     }
// // );

// router.post("/perfil", 
//     uploadFile("imagem_perfil_usu"), // nome do campo file no formulário
//     usuarioController.regrasValidacaoPerfil,
//     verificaUsuAutorizado([1, 2, 3], 'pages/restrito'),
//     async function (req, res) {
//         usuarioController.gravarPerfil(req, res);
//     }
// );

// Proteja a rota contaVendedor
// router.get("/contaVendedor", (req, res) => {
//     if (!req.session.usuario || !req.session.usuario.isVendedor) {
//         return res.redirect("/loginV");
//     }
//     res.render("pages/Conta-vendedor/contaVendedor", { 
//         usuario: req.session.usuario 
//     });
// });



// router.get('/produtos', 
// //   isAuthenticated,
//   produtosController.listarProdutos
// );


// Rota para pesquisa de produtos

// Mantenha APENAS esta rota para produtos:
router.get('/produtos', produtosController.pesquisarProdutos);

// Rota para produtos por categoria - CORRIJA o caminho:
router.get('/produtos/categoria/:categoria', (req, res) => {
  res.redirect(`/produtos?categoria=${req.params.categoria}`);
});

router.get('/produtos/:id', 
    verificarVendedor,
    produtosController.buscarProdutoPorId
);


// Rotas existentes
router.get('/pesquisar', produtosController.pesquisarProdutos);


router.get('/destaque/verificar/:produtoId', produtosController.verificarDestaque);
router.post('/destaque/adicionar', produtosController.adicionarDestaque);



// Rota POST (para requests do frontend moderno)
router.post("/addItem", verificarUsuario, carrinhoController.addItem);

// Rota GET (para compatibilidade ou testes diretos no navegador)  
router.get("/addItem", verificarUsuario, carrinhoController.addItem);
router.get("/removeItem", verificarUsuario ,carrinhoController.removeItem); 
router.post('/excluir-item', carrinhoController.excluirItem);
router.get("/excluirItem", carrinhoController.excluirItem);
router.get("/listar-carrinho", carrinhoController.listarcarrinho);
router.get("/get-carrinho-count", carrinhoController.getCarrinhoCount);
router.get("/get-carrinho-itens", carrinhoController.getCarrinhoItens);
router.post("/atualizar-quantidade", carrinhoController.atualizarQuantidade);

router.get("/enderecos", verificarCliente, enderecosController.exibirEnderecos, (req, res) => {
  res.render("pages/Conta-consumidor/enderecos");
});

router.post('/enderecos', verificarCliente, enderecosController.adicionarEndereco);
router.post('/enderecos/:id/principal', enderecosController.definirComoPrincipal);
router.post('/enderecos/:id/excluir', enderecosController.excluirEndereco);
router.post('/enderecos/:id/editar', enderecosController.processarEdicao);




router.get('/checkout/create-preference', MercadoPagoController.criarPreferencia);
router.post('/checkout/create-preference', MercadoPagoController.criarPreferencia);

router.get('/feedback', MercadoPagoController.feedback);

// Rotas para pagamento de planos
router.post('/plano/create-preference', verificarVendedor, pagamentoPlanoController.criarPreferenciaPlano);
router.get('/plano-feedback', pagamentoPlanoController.feedbackPlano);
router.get('/api/plano/status', verificarVendedor, pagamentoPlanoController.verificarStatusPlano);


router.get('/vendedor/:vendedorId/produtos', produtosController.buscarProdutosPorVendedor);

// Rotas para perfil público do vendedor
router.get('/vendedor/:id', perfilVendedorController.exibirPerfil);
router.get('/api/vendedor/:id', perfilVendedorController.buscarDadosVendedor);

router.get('/pedidos', verificarCliente, pedidosController.listarTodos);
router.get('/tudo', verificarCliente, pedidosController.listarTodos);
router.get('/aPagar', verificarCliente, (req, res) => pedidosController.listarAPagar(req, res, 'aPagar'));
router.get('/emAndamento', verificarCliente, (req, res) => pedidosController.listarEmAndamento(req, res, 'emAndamento'));
router.get('/finalizado', verificarCliente, (req, res) => pedidosController.listarFinalizado(req, res, 'finalizado'));
router.get('/cancelado', verificarCliente, (req, res) => pedidosController.listarCancelado(req, res, 'cancelado'));

// Middleware para verificar se usuário está logado (para admin)
function verificarLogado(req, res, next) {
    if (req.session.usuario) {
        return next();
    }
    res.redirect("/login");
}

// Admin login routes (sem proteção)
router.get('/admin/login', bloquearUsuarioComum, admController.exibirLogin);
router.post('/admin/login', admController.autenticarAdmin);
router.get('/admin/logout', admController.logoutAdmin);

// Admin routes (todas protegidas)
router.get('/homeADM', verificarAdmin, admController.inicio);
router.get('/admin/inicio', verificarAdmin, admController.inicio);
router.get('/admin/denuncias', verificarAdmin, admController.listarDenuncias);
router.get('/admin/denuncias/:id/detalhes', verificarAdmin, admController.verDetalhesDenuncia);
router.post('/admin/denuncias/:id/resolver', verificarAdmin, admController.resolverDenuncia);
router.post('/admin/denuncias/:id/reabrir', verificarAdmin, admController.reabrirDenuncia);
router.post('/admin/denuncias/:id/excluir-item', verificarAdmin, admController.excluirItemDenunciado);
router.post('/admin/denuncias/:id/desativar-usuario', verificarAdmin, admController.desativarUsuarioDenunciado);
router.get('/api/admin/dashboard', verificarAdmin, admController.getDashboardData);

// Páginas básicas do admin (todas protegidas)
router.get('/admin/usuarios', verificarAdmin, (req, res) => {
    res.render('pages/admin/usuarios');
});

router.get('/admin/produtos', verificarAdmin, (req, res) => {
    res.render('pages/admin/usuarios'); // Temporário - usar mesma página
});

router.get('/admin/relatorios', verificarAdmin, (req, res) => {
    res.render('pages/admin/usuarios'); // Temporário - usar mesma página
});

router.get('/admin/transacoes', verificarAdmin, (req, res) => {
    res.render('pages/admin/usuarios'); // Temporário - usar mesma página
});

router.get('/admin/configuracoes', verificarAdmin, (req, res) => {
    res.render('pages/admin/usuarios'); // Temporário - usar mesma página
});

// Denúncias
const denunciaController = require('../controllers/denunciaController');
router.get('/denunciar/:tipo/:id?', denunciaController.exibirFormularioDenuncia);
router.post('/denunciar/erro', denunciaController.submeterDenunciaErro);
router.post('/denunciar/comentario/:id', denunciaController.submeterDenunciaComentario);
router.post('/denunciar/produto/:id', denunciaController.submeterDenunciaProduto);
router.post('/denunciar/evento/:id', denunciaController.submeterDenunciaEvento);
router.post('/denunciar/usuario/:id', denunciaController.submeterDenunciaUsuario);

// Eventos
router.get('/eventos', eventoController.listarEventosPublicos);
router.post('/eventos', eventoController.listarEventosPublicos);
router.get('/evento/:id', eventoController.exibirDetalhesEvento);
router.post('/eventos/criar', verificarVendedor, eventoController.criarEvento);
router.get('/contaVendedor/eventos', verificarVendedor, eventoController.listarEventosVendedor);
router.get('/eventosVendedor', verificarVendedor, eventoController.listarEventosVendedor);
router.get('/meus-eventos', verificarVendedor, (req, res) => res.redirect('/eventosVendedor'));
router.get('/admin/eventos', verificarAdmin, admController.listarEventosPendentes);
router.post('/admin/eventos/:id/aprovar', verificarAdmin, admController.aprovarEvento);
router.post('/admin/eventos/:id/rejeitar', verificarAdmin, admController.rejeitarEvento);
router.get('/api/evento/:id', verificarVendedor, eventoController.buscarEventoPorId);

// Pagamento de eventos
router.get('/api/eventos/aguardando-pagamento', verificarVendedor, eventoController.listarEventosAguardandoPagamento);
router.post('/evento/criar-preferencia-pagamento', verificarVendedor, eventoController.criarPreferenciaPagamento);
router.get('/evento-pagamento-feedback', eventoController.feedbackPagamentoEvento);

// Rota para servir imagem do evento
router.get('/imagens/eventos/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, '../public/imagens/eventos', filename);

  // Verificar se o arquivo existe
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    // Imagem padrão se não houver imagem
    const defaultImagePath = path.join(__dirname, '../public/imagens/sem-imagem.jpg');
    if (fs.existsSync(defaultImagePath)) {
      res.sendFile(defaultImagePath);
    } else {
      res.status(404).send('Imagem não encontrada');
    }
  }
});

// Rotas para favoritos de eventos
router.post('/evento/:id/favorito', eventoController.toggleFavorito);
router.get('/api/favoritos', eventoController.listarFavoritos);
router.post('/api/favoritos/verificar', eventoController.verificarFavoritos);
router.get('/meus-eventos-favoritos', verificarUsuario, eventoController.exibirEventosFavoritos);

module.exports = router;






















