
// controllers/clientesController.js
const UsuarioModel = require('../models/model-usuario');
const ClienteModel = require('../models/model-cliente');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const { body } = require('express-validator');

module.exports = {
  // Regras de validação para o formulário
 regrasValidacao: [
    body('email')
      .isEmail().withMessage('E-mail inválido')
      .normalizeEmail(),
    
    body('nome_completo')
      .trim()
      .isLength({ min: 4, max: 255 }).withMessage('Nome deve ter 4 a 255 caracteres')
      .matches(/^[\p{L}\s']+$/u).withMessage('Use apenas letras e espaços')
      .custom(value => {
        const partes = value.trim().split(/\s+/);
        if (partes.length < 2 || partes.some(p => p.length < 2)) {
          throw new Error('Insira nome e sobrenome');
        }
        return true;
      }),

    body('senha')
      .trim()
      .isLength({ min: 6 }).withMessage('Senha deve ter 6+ caracteres')
      .matches(/\d/).withMessage('Senha precisa conter 1 número')
      .matches(/[A-Za-z]/).withMessage('Senha precisa conter letras'),

    body('confirm-senha')
      .custom((value, { req }) => value === req.body.senha)
      .withMessage('As senhas não coincidem'),
    
    body('cpf')
      .notEmpty().withMessage('CPF é obrigatório')
      .custom(async (cpf) => {
        if (await ClienteModel.verificarCPFExistente(cpf)) {
          throw new Error('CPF já cadastrado');
        }
      })
  ],

  // Cadastrar novo cliente
  cadastrarCliente: async (req, res) => {
     const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Transforma array de erros em objeto { campo: mensagem }
    const errosFormatados = {};
    errors.array().forEach((error) => {
      errosFormatados[error.param] = error.msg;
    });

    return res.render("pages/cadastre-se", {
      dados: req.body,
      erro: errosFormatados,  
      sucesso: null
    });
  }

    try {

      const { nome_completo, email, senha, cpf } = req.body;

      // Verificar se email já existe
      const usuarioExistente = await UsuarioModel.buscarPorEmail(email);
      if (usuarioExistente) {
        return res.render("pages/cadastre-se", {
          dados: req.body,
          erro: "Este email já está cadastrado",
          sucesso: null
        });
      }
      
      // Hash da senha
       const usuarioId = await UsuarioModel.create({
        NomeCompleto: nome_completo,
        Email: email,
        Senha: await bcrypt.hash(senha, 10)
      });


      await ClienteModel.criar({
        UsuarioId: usuarioId,
        CPF: cpf
      });

      req.flash('sucesso', 'Cadastro realizado! Faça login para continuar.');
      return res.redirect("/login");

    } catch (error) {
      console.error("Erro ao cadastrar cliente:", error);
      return res.render("pages/cadastre-se", {
        dados: req.body,
          erro: { geral: error.message || "Erro ao cadastrar. Tente novamente." },
        sucesso: null
      });
    }
  },
  // Autenticar cliente
  autenticarCliente: async (req, res) => {
    try {
      const { email, senha } = req.body;
      
      // Validação básica dos campos
      if (!email || !senha) {
        return res.render("pages/login", {
          erro: "Email e senha são obrigatórios",
          sucesso: null
        });
      }
      
       const usuario = await UsuarioModel.buscarPorEmail(email);
      const senhaValida = usuario ? await bcrypt.compare(senha, usuario.Senha) : false;
      
      if (!usuario || !senhaValida) {
        return res.render("pages/login", {
          erro: "Credenciais inválidas",
          sucesso: null
        });
      }

      // Verificar se é clientes
      const cliente = await ClienteModel.buscarPorUsuarioId(usuario.id);
      
      if (!cliente) {
        return res.render("pages/login", {
          erro: "Esta conta não está cadastrada como cliente",
          sucesso: null
        });
      }

      req.session.regenerate(() => {
        req.session.usuario = {
          id: usuario.id,
          email: usuario.Email,
          nome: usuario.NomeCompleto,
          isCliente: true,
          clienteId: cliente.id
        };
        return res.redirect("/contaConsumidor");
      });

    } catch (error) {
      console.error("Erro na autenticação:", error);
      return res.render("pages/login", {
        erro: "Erro no servidor. Tente novamente mais tarde.",
        sucesso: null
      });
    }
  },
 logout: (req, res) => {
    req.session.destroy(() => {
      res.redirect('/login');
    });
  }
};