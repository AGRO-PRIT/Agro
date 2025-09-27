const EventoModel = require('../models/model-evento');
const VendedorModel = require('../models/model-vendedor');
const pool = require('../../config/pool-conexoes');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const MercadoPagoController = require('./mercadoPagoController'); // Reutilizar para pagamento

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

      const duracao = parseInt(req.body.duracao);
      const valor_publicidade = EventoModel.calcularValorPublicidade(duracao);

      const eventoData = {
        UsuarioId: usuarioId,
        DescricaoEvento: req.body['DescriçãoEvento'] || req.body.DescricaoEvento,
        LogradouroId: req.body.LogradouroId ? parseInt(req.body.LogradouroId) : null,
        LinkEventi: req.body.LinkEventi,
        ValorEvento: parseFloat(req.body.ValorEvento),
        NomeEvento: req.body.NomeEvento,
        duracao: duracao,
        valor_publicidade: valor_publicidade
      };

      const eventoId = await EventoModel.criar(eventoData);
      const novoEvento = await EventoModel.buscarPorId(eventoId);

      // Salvar path da imagem no evento
      await pool.query('UPDATE Eventos SET ImgPathEvento = ? WHERE id = ?', [req.file.filename, eventoId]);

      res.status(201).json({ 
        success: true, 
        message: 'Evento criado com sucesso! Aguardando aprovação.',
        data: { ...novoEvento, ImgPath: req.file.filename }
      });
    } catch (error) {
      console.error("Erro ao criar evento:", error);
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
    const usuarioId = req.session.usuario.id;
    const eventos = await EventoModel.buscarPorUsuario(usuarioId);
    res.render('pages/Conta-vendedor/eventosVendedor', { eventos, usuario: req.session.usuario });
  } catch (error) {
    console.error("Erro ao listar eventos do vendedor:", error);
    res.status(500).render('pages/erro', { mensagem: 'Erro ao listar eventos' });
  }
};



// Aprovar evento
exports.aprovarEvento = async (req, res) => {
  try {
    const eventoId = req.params.id;
    const sucesso = await EventoModel.aprovar(eventoId);
    if (sucesso) {
      // Notificar vendedor (simplificado, pode usar email)
      req.flash('sucesso', 'Evento aprovado! O vendedor será notificado para pagamento.');
      res.redirect('/admin/eventos');
    } else {
      res.status(404).json({ success: false, message: 'Evento não encontrado' });
    }
  } catch (error) {
    console.error("Erro ao aprovar evento:", error);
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
    console.error("Erro ao rejeitar evento:", error);
    res.status(500).json({ success: false, message: 'Erro ao rejeitar evento' });
  }
};

// Listar eventos públicos (aprovados e pagos)
exports.listarEventosPublicos = async (req, res) => {
  try {
    const eventos = await EventoModel.listarAprovados();
    res.render('pages/eventos', { eventos });
  } catch (error) {
    console.error("Erro ao listar eventos públicos:", error);
    res.render('pages/eventos', { eventos: [] });
  }
};

// Criar preferência de pagamento para publicidade do evento
exports.criarPreferenciaPagamentoEvento = async (req, res) => {
  try {
    const eventoId = req.params.id;
    const evento = await EventoModel.buscarPorId(eventoId);
    if (!evento || evento.status !== 'aprovado_pendente_pagamento') {
      return res.status(400).json({ error: 'Evento não aprovado ou já processado' });
    }

    const { MercadoPagoConfig, Preference } = require('mercadopago');

    const client = new MercadoPagoConfig({
      accessToken: process.env.ACCESS_TOKEN,
      locale: 'pt-BR',
    });

    const preferenceClient = new Preference(client);

    const preferenceData = {
      items: [{
        id: `evento_${eventoId}`,
        title: `Publicidade Evento: ${evento.NomeEvento}`,
        unit_price: Number(evento.valor_publicidade),
        quantity: 1,
        currency_id: 'BRL'
      }],
      back_urls: {
        success: `${process.env.BASE_URL || 'http://localhost:3000'}/evento/feedback-pagamento/${eventoId}`,
        failure: `${process.env.BASE_URL || 'http://localhost:3000'}/evento/feedback-pagamento/${eventoId}`,
        pending: `${process.env.BASE_URL || 'http://localhost:3000'}/evento/feedback-pagamento/${eventoId}`,
      },
      auto_return: 'approved',
      external_reference: `evento_${eventoId}`,
      metadata: {
        platform: 'AgroBox',
        tipo: 'evento_publicidade',
        evento_id: eventoId
      }
    };

    const response = await preferenceClient.create({ body: preferenceData });

    res.json({
      success: true,
      id: response.id,
      init_point: response.init_point
    });
  } catch (error) {
    console.error("Erro ao criar preferência de pagamento:", error);
    res.status(500).json({ error: 'Erro ao criar pagamento' });
  }
};

// Feedback de pagamento do evento
exports.feedbackPagamentoEvento = async (req, res) => {
  try {
    const eventoId = req.params.id;
    const { status, payment_id, collection_status } = req.query;

    console.log('✅ Feedback de pagamento do evento:', {
      eventoId,
      status,
      payment_id,
      collection_status
    });

    const evento = await EventoModel.buscarPorId(eventoId);

    if (evento && evento.status === 'aprovado_pendente_pagamento') {
      if (status === 'approved' || collection_status === 'approved') {
        // Confirmar pagamento e publicar evento
        await EventoModel.confirmarPagamento(eventoId);
        req.flash('sucesso', 'Pagamento confirmado! Evento publicado.');
        console.log('🎉 Evento publicado:', eventoId);
      } else {
        req.flash('erro', 'Pagamento não aprovado.');
        console.log('❌ Pagamento não aprovado para evento:', eventoId);
      }
    } else {
      console.log('⚠️ Evento não encontrado ou status inválido:', eventoId);
    }

    res.redirect('/contaVendedor/eventos'); // Redirecionar para página do vendedor
  } catch (error) {
    console.error("Erro no feedback de pagamento do evento:", error);
    req.flash('erro', 'Erro ao processar feedback do pagamento.');
    res.redirect('/contaVendedor/eventos');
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
    console.error("Erro ao buscar evento por ID:", error);
    res.status(500).json({ success: false, message: 'Erro ao buscar evento' });
  }
};

// Upload middleware para eventos
exports.uploadMiddleware = upload.single('ImgEvento');
