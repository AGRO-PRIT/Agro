const EventoModel = require('../models/model-evento');
const VendedorModel = require('../models/model-vendedor');
const FavoritoModel = require('../models/model-favorito');
const pool = require('../../config/pool-conexoes');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../public/imagens/eventos');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'evento-' + uniqueSuffix + path.extname(file.originalname));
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

// Criar evento (para vendedores)
exports.criarEvento = [
  upload.single('ImgEvento'),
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
          message: 'Imagem do evento é obrigatória' 
        });
      }

      const diasAnuncio = parseInt(req.body.diasAnuncio) || 1;
      const valorPublicidade = diasAnuncio * 10; // R$ 10 por dia

      const eventoData = {
        UsuarioId: usuarioId,
        DescricaoEvento: req.body.DescricaoEvento,
        LinkEvento: req.body.LinkEvento || '',
        ValorEvento: parseFloat(req.body.ValorEvento),
        NomeEvento: req.body.NomeEvento,
        data_evento: req.body.dataEvento,
        hora_evento: req.body.horaEvento,
        local: req.body.localEvento,
        dias_anuncio: diasAnuncio,
        valor_publicidade: valorPublicidade
      };

      const eventoId = await EventoModel.criar(eventoData);
      const novoEvento = await EventoModel.buscarPorId(eventoId);

      // Salvar path da imagem no evento
      await pool.query('UPDATE Eventos SET ImgPathEvento = ? WHERE id = ?', [req.file.filename, eventoId]);

      res.status(201).json({
        success: true,
        message: `Evento criado com sucesso! Aguardando aprovação. Valor da publicidade: R$ ${valorPublicidade.toFixed(2)} (${diasAnuncio} dias).`,
        data: { ...novoEvento, ImgPath: req.file.filename }
      });
    } catch (error) {
      req.flash('error', 'Erro ao criar evento');
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      res.status(500).json({ 
        success: false, 
        message: 'Erro ao criar evento' 
      });
    }
  }
];

// Listar eventos do vendedor
exports.listarEventosVendedor = async (req, res) => {
  try {
    if (!req.session.usuario) {
      return res.redirect('/loginV');
    }
    
    const usuarioId = req.session.usuario.id;
    const eventos = await EventoModel.buscarPorUsuario(usuarioId) || [];
    
    res.render('pages/Conta-vendedor/eventosVendedor', { 
      eventos, 
      usuario: req.session.usuario,
      parseFloat // Disponibilizar parseFloat para o EJS
    });
  } catch (error) {
    req.flash('error', 'Erro ao carregar eventos');
    res.render('pages/Conta-vendedor/eventosVendedor', { 
      eventos: [], 
      usuario: req.session.usuario || null,
      parseFloat
    });
  }
};



// Aprovar evento
exports.aprovarEvento = async (req, res) => {
  try {
    const eventoId = req.params.id;
    const sucesso = await EventoModel.aprovar(eventoId);
    if (sucesso) {
      // Notificar vendedor (simplificado, pode usar email)
      req.flash('sucesso', 'Evento aprovado com sucesso!');
      res.redirect('/admin/eventos');
    } else {
      res.status(404).json({ success: false, message: 'Evento não encontrado' });
    }
  } catch (error) {
    req.flash('error', 'Erro ao aprovar evento');
    res.status(500).json({ success: false, message: 'Erro ao aprovar evento' });
  }
};

// Rejeitar evento
exports.rejeitarEvento = async (req, res) => {
  try {
    const eventoId = req.params.id;
    const justificativa = req.body.justificativa;
    const sucesso = await EventoModel.rejeitar(eventoId, justificativa);
    if (sucesso) {
      req.flash('sucesso', 'Evento rejeitado.');
      res.redirect('/admin/eventos');
    } else {
      res.status(404).json({ success: false, message: 'Evento não encontrado' });
    }
  } catch (error) {
    req.flash('error', 'Erro ao rejeitar evento');
    res.status(500).json({ success: false, message: 'Erro ao rejeitar evento' });
  }
};

// Listar eventos públicos (aprovados)
exports.listarEventosPublicos = async (req, res) => {
  try {
    const termoPesquisa = req.query.search;
    let eventos;
    
    if (termoPesquisa && termoPesquisa.trim() !== '') {
      eventos = await EventoModel.pesquisar(termoPesquisa.trim());
    } else {
      eventos = await EventoModel.listarAprovados();
    }
    
    res.render('pages/eventos', { 
      eventos, 
      usuario: req.session.usuario,
      eventSearchQuery: termoPesquisa || ''
    });
  } catch (error) {
    req.flash('error', 'Erro ao carregar eventos');
    res.render('pages/eventos', { 
      eventos: [], 
      usuario: req.session.usuario,
      eventSearchQuery: req.query.search || ''
    });
  }
};

// Exibir detalhes do evento público
exports.exibirDetalhesEvento = async (req, res) => {
  try {
    const eventoId = req.params.id;
    if (!eventoId) {
      return res.redirect('/eventos');
    }

    const evento = await EventoModel.buscarPorId(eventoId);
    if (!evento || evento.status !== 'aprovado_pago') {
      return res.redirect('/eventos');
    }

    // Buscar outros eventos (excluindo o atual)
    const todosEventos = await EventoModel.listarAprovados();
    const outrosEventos = todosEventos.filter(e => e.id !== parseInt(eventoId)).slice(0, 12);

    res.render('pages/evento2', { evento, outrosEventos, usuario: req.session.usuario });
  } catch (error) {
    req.flash('error', 'Erro ao carregar detalhes do evento');
    res.redirect('/eventos');
  }
};



// Buscar evento por ID (API)
exports.buscarEventoPorId = async (req, res) => {
  try {
    const eventoId = req.params.id;
    const evento = await EventoModel.buscarPorId(eventoId);

    if (!evento) {
      return res.status(404).json({ success: false, message: 'Evento não encontrado' });
    }

    // Verificar se o evento pertence ao usuário logado
    if (evento.UsuarioId !== req.session.usuario.id) {
      return res.status(403).json({ success: false, message: 'Acesso negado' });
    }

    res.json({
      success: true,
      data: evento
    });
  } catch (error) {
    req.flash('error', 'Erro ao buscar evento');
    res.status(500).json({ success: false, message: 'Erro ao buscar evento' });
  }
};

// Listar eventos aprovados aguardando pagamento
exports.listarEventosAguardandoPagamento = async (req, res) => {
  try {
    const usuarioId = req.session.usuario.id;
    const eventos = await EventoModel.listarAprovadosAguardandoPagamento(usuarioId);
    res.json({ success: true, eventos });
  } catch (error) {
    req.flash('error', 'Erro ao listar eventos aguardando pagamento');
    res.status(500).json({ success: false, message: 'Erro ao listar eventos' });
  }
};

// Criar preferência de pagamento para evento
exports.criarPreferenciaPagamento = async (req, res) => {
  try {
    const { eventoId } = req.body;
    const usuarioId = req.session.usuario.id;
    
    const evento = await EventoModel.buscarPorId(eventoId);
    
    if (!evento || evento.UsuarioId !== usuarioId) {
      return res.status(404).json({ success: false, message: 'Evento não encontrado' });
    }
    
    if (evento.status !== 'aprovado_pendente_pagamento') {
      return res.status(400).json({ success: false, message: 'Evento não está disponível para pagamento' });
    }

    const { MercadoPagoConfig, Preference } = require('mercadopago');
    
    const client = new MercadoPagoConfig({ 
      accessToken: process.env.ACCESS_TOKEN,
      locale: 'pt-BR',
    });
    
    const preferenceClient = new Preference(client);
    
    const preferenceData = {
      items: [{
        id: evento.id.toString(),
        title: `Publicidade - ${evento.NomeEvento}`,
        quantity: 1,
        unit_price: Number(evento.valor_publicidade),
        currency_id: 'BRL'
      }],
      back_urls: {
        success: `${process.env.BASE_URL}/evento-pagamento-feedback`,
        failure: `${process.env.BASE_URL}/evento-pagamento-feedback`,
        pending: `${process.env.BASE_URL}/evento-pagamento-feedback`
      },
      auto_return: 'approved',
      external_reference: eventoId.toString(),
      payment_methods: {
        excluded_payment_types: [
          { id: 'ticket' },
          { id: 'atm' }
        ],
        installments: 12,
        default_installments: 1
      },
      metadata: {
        platform: 'AgroBox-Eventos',
        evento_id: eventoId.toString(),
        usuario_id: usuarioId.toString()
      }
    };
    
    const response = await preferenceClient.create({ body: preferenceData });

    res.json({
      success: true,
      id: response.id,
      init_point: response.init_point
    });
    
  } catch (error) {
    req.flash('error', 'Erro ao processar pagamento');
    res.status(500).json({ success: false, message: 'Erro ao processar pagamento' });
  }
};

// Feedback do pagamento do evento
exports.feedbackPagamentoEvento = async (req, res) => {
  try {
    console.log('Feedback recebido:', req.query);
    const { payment_id, status, external_reference, collection_status } = req.query;
    
    if (!external_reference) {
      console.log('Sem external_reference');
      return res.redirect('/eventosVendedor');
    }
    
    const eventoId = parseInt(external_reference);
    console.log('Evento ID:', eventoId, 'Status:', status, 'Payment ID:', payment_id);
    
    if (status === 'approved') {
      console.log('Atualizando status para pago');
      await EventoModel.atualizarStatusPagamento(eventoId, 'pago');
      req.flash('sucesso', 'Pagamento confirmado! Seu evento já está sendo anunciado.');
    } else {
      console.log('Pagamento não aprovado');
      req.flash('erro', 'Pagamento não foi aprovado. Tente novamente.');
    }
    
    res.redirect('/eventosVendedor');
    
  } catch (error) {
    req.flash('error', 'Erro no processamento do pagamento');
    res.redirect('/eventosVendedor');
  }
};

// Upload middleware para eventos
exports.uploadMiddleware = upload.single('ImgEvento');

// Favoritar/Desfavoritar evento
exports.toggleFavorito = async (req, res) => {
  try {
    if (!req.session.usuario) {
      return res.status(401).json({ success: false, message: 'Usuário não logado' });
    }

    const usuarioId = req.session.usuario.id;
    const eventoId = req.params.id;

    // Verificar se evento existe e está aprovado
    const evento = await EventoModel.buscarPorId(eventoId);
    if (!evento || evento.status !== 'aprovado_pago') {
      return res.status(404).json({ success: false, message: 'Evento não encontrado' });
    }

    // Verificar se já está favoritado
    const jaFavoritado = await FavoritoModel.verificarFavorito(usuarioId, eventoId);

    let sucesso;
    let acao;
    if (jaFavoritado) {
      sucesso = await FavoritoModel.removerFavorito(usuarioId, eventoId);
      acao = 'removido';
    } else {
      sucesso = await FavoritoModel.adicionarFavorito(usuarioId, eventoId);
      acao = 'adicionado';
    }

    if (sucesso) {
      res.json({ 
        success: true, 
        favorito: !jaFavoritado,
        message: `Evento ${acao} dos favoritos` 
      });
    } else {
      res.status(500).json({ success: false, message: 'Erro ao processar favorito' });
    }
  } catch (error) {
    req.flash('error', 'Erro ao processar favorito');
    res.status(500).json({ success: false, message: 'Erro interno do servidor' });
  }
};

// Listar eventos favoritos do usuário
exports.listarFavoritos = async (req, res) => {
  try {
    if (!req.session.usuario) {
      return res.status(401).json({ success: false, message: 'Usuário não logado' });
    }

    const usuarioId = req.session.usuario.id;
    const favoritos = await FavoritoModel.listarFavoritos(usuarioId);

    res.json({ success: true, favoritos });
  } catch (error) {
    req.flash('error', 'Erro ao listar favoritos');
    res.status(500).json({ success: false, message: 'Erro ao listar favoritos' });
  }
};

// Verificar status de favorito de múltiplos eventos
exports.verificarFavoritos = async (req, res) => {
  try {
    if (!req.session.usuario) {
      return res.json({ success: true, favoritos: {} });
    }

    const usuarioId = req.session.usuario.id;
    const { eventosIds } = req.body;

    if (!Array.isArray(eventosIds)) {
      return res.status(400).json({ success: false, message: 'IDs de eventos inválidos' });
    }

    const favoritos = {};
    for (const eventoId of eventosIds) {
      favoritos[eventoId] = await FavoritoModel.verificarFavorito(usuarioId, eventoId);
    }

    res.json({ success: true, favoritos });
  } catch (error) {
    req.flash('error', 'Erro ao verificar favoritos');
    res.status(500).json({ success: false, message: 'Erro ao verificar favoritos' });
  }
};

// Exibir página de eventos favoritos
exports.exibirEventosFavoritos = async (req, res) => {
  try {
    const usuarioId = req.session.usuario.id;
    const favoritos = await FavoritoModel.listarFavoritos(usuarioId);

    res.render('pages/meus-eventos-favoritos', { 
      favoritos, 
      usuario: req.session.usuario
    });
  } catch (error) {
    req.flash('error', 'Erro ao carregar eventos favoritos');
    res.render('pages/meus-eventos-favoritos', { 
      favoritos: [], 
      usuario: req.session.usuario
    });
  }
};
