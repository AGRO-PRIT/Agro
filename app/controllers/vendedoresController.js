
// controllers/vendedoresController.js
const UsuarioModel = require('../models/model-usuario');
const VendedorModel = require('../models/model-vendedor');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const { body } = require('express-validator');

module.exports = {
  // Regras de validação para o formulário
  regrasValidacao: [
    body('email').isEmail().withMessage('E-mail inválido!').normalizeEmail()
    .custom(async (email) => {
        const usuario = await UsuarioModel.buscarPorEmail(email);
        if (usuario) throw new Error('Este e-mail já está cadastrado');
      }),
     body('nome_completo')
      .trim()
      .isLength({ min: 4, max: 255 })
      .withMessage('O nome deve ter entre 4 e 255 caracteres')
      .matches(/^[\p{L}\s']+$/u).withMessage('Use apenas letras e espaços')
       .custom(value => {
      const partes = value.trim().split(/\s+/);
      if (partes.length < 2 || partes.some(p => p.length < 2)) {
        throw new Error('Insira nome e sobrenome (mínimo 2 letras cada)');
      }
      return true;
    }),


    body('senha')
      .trim()
      .isLength({ min: 6 }).withMessage('Mínimo 6 caracteres')
      .matches(/\d/).withMessage('Deve conter pelo menos 1 número')
      .matches(/[A-Za-z]/).withMessage('Deve conter letras'),

    body('confirm-senha')
      .custom((value, { req }) => value === req.body.senha)
      .withMessage('As senhas não coincidem'),

    body('cnpj')
      .notEmpty().withMessage('CNPJ é obrigatório')
      .custom(async (cnpj) => {
        if (await VendedorModel.verificarCNPJExistente(cnpj)) {
          throw new Error('CNPJ já cadastrado');
        }
        })
  ],

  // Cadastrar novo vendedor
  cadastrarVendedor: async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errosFormatados = {};
    errors.array().forEach((error) => {
      errosFormatados[error.param] = error.msg;
    });

    return res.render("pages/cadastre-seV", {
      dados: req.body || {},
      erro: errosFormatados,
      sucesso: null
    });
  }
    try {

      const { nome_completo, email, senha, cnpj } = req.body;

    
       if (await VendedorModel.verificarCNPJExistente(cnpj)) {
        return res.render("pages/cadastre-seV", {
          dados: req.body,
          erro: "CNPJ já cadastrado",
          sucesso: null
        });
      }

      const usuarioExistente = await UsuarioModel.findByEmail(email);
      if (usuarioExistente) {
        return res.render("pages/cadastre-seV", {
          dados: req.body,
          erro: "Este email já está cadastrado",
          sucesso: null
        });
      }
      
    // Criar usuário + vendedor
    const usuarioId = await UsuarioModel.create({
      NomeCompleto: nome_completo,
      Email: email,
      Senha: await bcrypt.hash(senha, 10) // Hash inline
    });
      
      // Criar o vendedor (apenas com CNPJ)
      await VendedorModel.create({
        UsuarioId: usuarioId,
        CNPJ: cnpj
      });
      
      // Redirecionar para login com mensagem de sucesso
      req.flash('sucesso', 'Cadastro de vendedor realizado com sucesso! Faça login para continuar.');
      return res.redirect("/loginV");
    } catch (error) {
      console.error("Erro ao cadastrar vendedor:", error);
      return res.render("pages/cadastre-seV", {
        dados: req.body,
         erro: error.message || "Erro no cadastro. Tente novamente.",
        sucesso: null
      });
    }
  },

  // Autenticar vendedor
  autenticarVendedor: async (req, res) => {
    try {
      const { email, senha } = req.body;
      
      // Validação básica dos campos
      if (!email || !senha) {
        return res.render("pages/loginV", {
          erro: "Email e senha são obrigatórios",
          sucesso: null
        });
      }
      
      // Buscar usuário
       const usuario = await UsuarioModel.buscarPorEmail(email);
    const senhaValida = usuario ? await bcrypt.compare(senha, usuario.Senha) : false;
      
      if (!usuario || !senhaValida) {
      return res.render("pages/loginV", {
        erro: "Credenciais inválidas", // Mensagem unificada para segurança
        sucesso: null
      });
    }


      // Verificar se é vendedor
      const vendedor = await VendedorModel.buscarPorUsuarioId(usuario.id);
      
      if (!vendedor) {
        return res.render("pages/loginV", {
          erro: "Esta conta não está cadastrada como vendedor",
          sucesso: null
        });
      }

            // Configurar sessão segura
      
         // Sessão segura
    req.session.regenerate(() => { // Proteção contra fixation attacks
      req.session.usuario = {
        id: usuario.id,
        email: usuario.Email,
        nome: usuario.NomeCompleto,
        isVendedor: true,
        vendedorId: vendedor.id,
        criadoEm: new Date() // Opcional: para tracking de sessão
      };
      return res.redirect("/contaVendedor");
    });

    } catch (error) {
      console.error("Erro na autenticação:", error);
      return res.render("pages/loginV", {
        erro: "Erro interno. Tente mais tarde.",
        sucesso: null
      });
    }
  },

  // Método para logout (adicionado)
  logout: (req, res) => {
    req.session.destroy(() => {
      res.redirect('/loginV');
    });
  }
};