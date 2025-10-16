
const UsuarioModel = require('../models/model-usuario');
const ClienteModel = require('../models/model-cliente');
const VendedorModel = require('../models/model-vendedor');
const { gerarToken } = require('../utils/jwtUtil');
const { enviarEmail } = require('../utils/mailer');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const { body } = require('express-validator');
const { application } = require('express');

module.exports = {
 
  regrasValidacao: [
     body('nome_completo')
      .isLength({ min: 5, max: 100 })
      .withMessage('Nome deve conter de 5 a 100 caracteres!'),
    body('email').isEmail().withMessage('E-mail inválido!'),
   
    body('senha')
      .isLength({ min: 8 })
      .matches(/^(?=.*[0-9])(?=.*[!@#$%^&*])/)
      .withMessage('A senha deve ter pelo menos 8 caracteres, incluindo pelo menos um número e um caractere especial (!@#$%^&*).'),
    body('cpf')
      .notEmpty()
      .withMessage('CPF é obrigatório para clientes'),
    body('data_nascimento')
      .notEmpty()
      .withMessage('Data de nascimento é obrigatória')
      .isDate()
      .withMessage('Data de nascimento inválida'),
  ],

  
  cadastrarCliente: async (req, res) => {
    try {

      const { nome_completo, email, senha, cpf, data_nascimento  } = req.body;

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        // Map errors to specific fields
        const fieldErrors = {};
        errors.array().forEach(error => {
          fieldErrors[error.path] = error.msg;
        });

        return res.render("pages/cadastre-se", {
          dados: req.body,
          erros: errors.array(),
          fieldErrors: fieldErrors,
          sucesso: null
        });
      }

      if (!nome_completo || nome_completo.trim().split(' ').length < 2) {
        return res.render("pages/cadastre-se", {
          dados: req.body,
          erros: [{ msg: "Por favor, insira seu nome completo (nome e sobrenome)." }],
          sucesso: null
        });
      }
      
      
      const usuarioExistente = await UsuarioModel.findByEmail(email);
      if (usuarioExistente) {
        return res.render("pages/cadastre-se", {
          dados: req.body,
          erros: [{ msg: "Este email já está cadastrado" }],
          sucesso: null, 
          
        });
      }
      
  const cpfExistente = await ClienteModel.buscarPorCPF(cpf);
      if (cpfExistente) {
        return res.render("pages/cadastre-se", {
          dados: req.body,
          erros: [{ msg: "Este CPF já está cadastrado em nossa base de dados" }],
          sucesso: null
        });
      }
     
      
    
      const usuarioId = await UsuarioModel.create({
        NomeCompleto: nome_completo,
        Email: email,
        Senha: await bcrypt.hash(senha, 10),
        DataNascimento: data_nascimento,
        DataCadastro: new Date()
      });
      

       if (!usuarioId) {
            throw new Error("Falha ao criar usuário");
        }

       
        try {
            await ClienteModel.create({
                UsuarioId: usuarioId,
                CPF: cpf
            });
            
            // Criar perfil com o primeiro nome
            const PerfilModel = require('../models/model-perfil');
            const primeiroNome = nome_completo.trim().split(' ')[0];
            await PerfilModel.criarOuAtualizar({
                UsuarioId: usuarioId,
                NomeUsuario: primeiroNome,
                Descricao: null,
                ImgPathPerfil: null
            });
        } catch (error) {
            
            await UsuarioModel.remover(usuarioId);
            throw error;
        }

         try {
        const token = gerarToken({ 
          id: usuarioId, 
          email: email,
          purpose: 'email_verification' 
        });

        await enviarEmail({
          to: email,
          token: token,
          tipo: 'verificacao'
        });

        req.flash('sucesso', 'Cadastro realizado! Verifique seu e-mail para ativar sua conta.');
        return res.redirect(`/email-nao-verificado?email=${encodeURIComponent(email)}&sucesso=Cadastro realizado! Verifique seu e-mail para ativar sua conta.`);

      } catch (emailError) {
        console.error('Erro ao enviar e-mail de verificação:', emailError);
       
        req.flash('sucesso', 'Cadastro realizado! Mas houve um erro ao enviar o e-mail de verificação.');
        return res.redirect(`/email-nao-verificado?email=${encodeURIComponent(email)}&sucesso=Cadastro realizado! Mas houve um erro ao enviar o e-mail de verificação.`);
      }

    } catch (error) {
      console.error("Erro ao cadastrar cliente:", error);
      
      if (error.code === 'ER_DUP_ENTRY' && error.sqlMessage.includes('cliente.CPF')) {
        return res.render("pages/cadastre-se", {
          dados: req.body,
          erros: [{ msg: "Este CPF já está cadastrado em nossa base de dados" }],
          sucesso: null
        });
      }
      
      return res.render("pages/cadastre-se", {
        dados: req.body,
        erros: [{ msg: error.message || "Erro ao cadastrar cliente. Tente novamente." }],
        sucesso: null, 
        dadosNotificacao: {
          titulo: "Erro ao cadastrar cliente",
          mensagem: "Tente novamente.",
          tipo: "error"
        }
      });
    }
  },




regrasValidacaoEdicao: [
    body('nome_completo')
        .isLength({ min: 5, max: 100 })
        .withMessage('Nome deve conter de 5 a 100 caracteres!'),
    body('email').isEmail().withMessage('E-mail inválido!'),
    body('cpf')
        .notEmpty()
        .withMessage('CPF é obrigatório')
        .isLength({ min: 11, max: 14 })
        .withMessage('CPF inválido'),
    body('data_nascimento')
        .notEmpty()
        .withMessage('Data de nascimento é obrigatória')
        .isDate()
        .withMessage('Data de nascimento inválida')
],


editarCliente: async (req, res) => {
    try {
        const { id } = req.params;
        const { nome_completo, email, celular, data_nascimento, cpf } = req.body;

        
        const usuarioUpdates = {};
        const clienteUpdates = {};
        
        if (nome_completo) usuarioUpdates.nome_completo = nome_completo;
        if (email) usuarioUpdates.email = email;
        if (celular) usuarioUpdates.Celular = celular;
        if (data_nascimento) usuarioUpdates.data_nascimento = data_nascimento;
        if (cpf) clienteUpdates.CPF = cpf;

        
        if (Object.keys(usuarioUpdates).length > 0) {
            await UsuarioModel.atualizar(req.session.usuario.id, usuarioUpdates);
        }
        
        if (Object.keys(clienteUpdates).length > 0) {
            await ClienteModel.atualizar(id, clienteUpdates);
        }

        req.flash('sucesso', 'Informações atualizadas com sucesso!');
        return res.redirect("/contaConsumidor");
    } catch (error) {
        console.error("Erro ao editar cliente:", error);
        req.flash('erro', 'Erro ao atualizar informações. Tente novamente.');
        return res.redirect("/configuracoes");
    }
},


exibirConfiguracoes: async (req, res) => {
    try {
       
        const usuario = await UsuarioModel.findId(req.session.usuario.id);
        
        
        const cliente = await ClienteModel.buscarPorUsuarioId(req.session.usuario.id);
        
       
        const dadosUsuario = {
            ...usuario,
            CPF: cliente ? cliente.CPF : null
        };
        
       
        res.render("pages/Conta-consumidor/configuracoes", {
            usuario: dadosUsuario, 
            erros: req.flash('erro') || [],
            sucesso: req.flash('sucesso') || []
        });
    } catch (error) {
        console.error("Erro ao carregar configurações:", error);
        res.redirect("/contaConsumidor");
    }
},


  autenticarCliente: async (req, res) => {
    try {
      const { email, senha } = req.body;
      
      
      if (!email || !senha) {
        return res.render("pages/login", {
          dados: req.body,
          erros: [{ msg: "Email e senha são obrigatórios" }],
          sucesso: null
        });
      }
      
      
      const usuario = await UsuarioModel.buscarPorEmail(email);

      if (!usuario) {
        return res.render("pages/login", {
          dados: req.body,
          erros: [{ msg: "Email ou senha incorretos" }],
          sucesso: null
        });
      }

      // Verificar se o usuário é um vendedor (não pode logar como cliente)
      const vendedor = await VendedorModel.buscarPorUsuarioId(usuario.id);
      if (vendedor) {
        return res.render("pages/login", {
          dados: req.body,
          erros: [{ msg: "Esta conta está cadastrada como vendedor. Use a página de login de vendedor." }],
          sucesso: null
        });
      }


const emailVerificado = parseInt(usuario.EmailVerificado);
if (emailVerificado !== 1) {

    const token = gerarToken({
        id: usuario.id,
        email: usuario.Email,
        purpose: 'email_verification'
    });

    await enviarEmail({
        to: usuario.Email,
        token: token,
        tipo: 'verificacao'
    });

    return res.render("pages/email-nao-verificado", {
        email: usuario.Email,
        erros: [],
        sucesso: 'E-mail de verificação enviado! Verifique sua caixa de entrada.',
        dadosNotificacao: {
            titulo: "E-mail não verificado",
            mensagem: "Enviamos um novo link de verificação para seu e-mail.",
            tipo: "warning"
        }
    });
}
      
      
      const senhaCorreta = await bcrypt.compare(senha, usuario.Senha);
      
      if (!senhaCorreta) {
        return res.render("pages/login", {
          dados: req.body,
          erros: [{ msg: "Email ou senha incorretos" }],
          sucesso: null
        });
      }

      const cliente = await ClienteModel.buscarPorUsuarioId(usuario.id);
      
      if (!cliente) {
        return res.render("pages/login", {
          dados: req.body,
          erros: [{ msg: "Esta conta não está cadastrada como consumidor" }],
          sucesso: null
        });
      }

      
      // Buscar nome do perfil
      const PerfilModel = require('../models/model-perfil');
      const perfil = await PerfilModel.buscarPorUsuarioId(usuario.id);
      
      req.session.usuario = {
        id: usuario.id,
        email: usuario.Email,
        nome: usuario.NomeCompleto,
        nomeExibicao: perfil?.NomeUsuario || usuario.NomeCompleto.split(' ')[0],
        isCliente: true,
         isVendedor: false, 
        clienteId: cliente.id
      };

      
      return res.redirect("/contaConsumidor");
    } catch (error) {
      console.error("Erro no login:", error);
      res.render("pages/login", {
        dados: req.body,
        erros: [{ msg: error.message || "Erro interno. Tente novamente mais tarde." }],
        sucesso: null
      });
    }
  }
};
