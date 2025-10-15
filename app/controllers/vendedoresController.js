
const UsuarioModel = require('../models/model-usuario');
const VendedorModel = require('../models/model-vendedor');
const ClienteModel = require('../models/model-cliente');
const LogradouroModel = require('../models/model-logradouro');
const { gerarToken } = require('../utils/jwtUtil');
const { enviarEmail } = require('../utils/mailer');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const { body } = require('express-validator');

module.exports = {
  // Regras de validação para o formulário
  regrasValidacao: [
    body('email').isEmail().withMessage('E-mail inválido!'),
    body('nome_completo')
      .isLength({ min: 5, max: 100 })
      .withMessage('Nome deve conter de 5 a 100 caracteres!'),
    body('senha')
      .isLength({ min: 8 })
      .matches(/^(?=.*[0-9])(?=.*[!@#$%^&*])/)
      .withMessage('A senha deve ter pelo menos 8 caracteres, incluindo pelo menos um número e um caractere especial (!@#$%^&*).'),
    body('cnpj')
      .notEmpty()
      .withMessage('CNPJ é obrigatório para vendedores'), 
    body('data_nascimento')
      .notEmpty()
      .withMessage('Data de nascimento é obrigatória')
      .isDate()
      .withMessage('Data de nascimento inválida'),
    body('cep')
      .notEmpty()
      .withMessage('CEP é obrigatório'),
    body('numero')
      .notEmpty()
      .withMessage('Número é obrigatório'),
    body('complemento')
      .notEmpty()
      .withMessage('Complemento é obrigatório'),
  ],

  
  cadastrarVendedor: async (req, res) => {
    try {

      const { nome_completo, email, senha, cnpj, data_nascimento, cep, complemento, numero } = req.body;

      // Validar os dados de entrada
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        // Map errors to specific fields
        const fieldErrors = {};
        errors.array().forEach(error => {
          fieldErrors[error.path] = error.msg;
        });

        return res.render("pages/cadastre-seV", {
          dados: req.body,
          erros: errors.array(),
          fieldErrors: fieldErrors,
          sucesso: null
        });
      }

      
      if (!nome_completo || nome_completo.trim().split(' ').length < 2) {
        return res.render("pages/cadastre-seV", {
          dados: req.body,
          erros: [{ msg: "Por favor, insira seu nome completo (nome e sobrenome)." }],
          sucesso: null
        });
      }
      
      
      const usuarioExistente = await UsuarioModel.findByEmail(email);
      if (usuarioExistente) {
        return res.render("pages/cadastre-seV", {
          dados: req.body,
          erros: [{ msg: "Este email já está cadastrado" }],
          sucesso: null
        });
      }
      

        const cnpjExistente = await VendedorModel.buscarPorCNPJ(cnpj);
      if (cnpjExistente) {
        return res.render("pages/cadastre-seV", {
          dados: req.body,
          erros: [{ msg: "Este CNPJ já está cadastrado em nossa base de dados" }],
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
            await VendedorModel.create({
                UsuarioId: usuarioId,
                CNPJ: cnpj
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
          await LogradouroModel.create({
            UsuarioId: usuarioId,
            CEP: cep.replace(/\D/g, ''),
            Complemento: complemento,
            Numero: numero
          });
        } catch (error) {
          await UsuarioModel.remover(usuarioId);
          await VendedorModel.remover(usuarioId);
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
      console.error("Erro ao cadastrar vendedor:", error);
      if (error.code === 'ER_DUP_ENTRY' && error.sqlMessage.includes('Vendedores.CNPJ')) {
        return res.render("pages/cadastre-seV", {
          dados: req.body,
          erros: [{ msg: "Este CNPJ já está cadastrado em nossa base de dados" }],
          sucesso: null
        });
      }
      
      return res.render("pages/cadastre-seV", {
        dados: req.body,
        erros: [{ msg: error.message || "Erro ao cadastrar vendedor. Tente novamente." }],
        sucesso: null
      });
    }
  },
      
//       // Redirecionar para login com mensagem de sucesso
//       req.flash('sucesso', 'Cadastro de vendedor realizado com sucesso! Faça login para continuar.');
//       return res.redirect("/loginV");
//     } catch (error) {
//       console.error("Erro ao cadastrar vendedor:", error);
//      if (error.code === 'ER_DUP_ENTRY' && error.sqlMessage.includes('vendedores.CNPJ')) {
//             return res.render("pages/cadastre-seV", {
//                 dados: req.body,
//                 erros: [{ msg: "Este CNPJ já está cadastrado em nossa base de dados" }],
//                 sucesso: null
//             });
//         }
        
//        return res.render("pages/cadastre-seV", {
//             dados: req.body,
//             erros: [{ msg: error.message || "Erro ao cadastrar vendedor. Tente novamente." }],
//             sucesso: null
//         });
//     }
// },

regrasValidacaoEdicao: [
    body('nome_completo')
        .isLength({ min: 5, max: 100 })
        .withMessage('Nome deve conter de 5 a 100 caracteres!'),
    body('email').isEmail().withMessage('E-mail inválido!'),
    body('cnpj')
        .notEmpty()
        .withMessage('CNPJ é obrigatório')
        .isLength({ min: 14, max: 18 })
        .withMessage('CNPJ inválido'),
    body('data_nascimento')
        .notEmpty()
        .withMessage('Data de nascimento é obrigatória')
        .isDate()
        .withMessage('Data de nascimento inválida')
],


// editarVendedor: async (req, res) => {
//     try {
//         const { id } = req.params; // ID do vendedor
//         const { nome_completo, email, celular, data_nascimento, cnpj, razao_social, nome_fantasia } = req.body;

//         const errors = validationResult(req);
//         if (!errors.isEmpty()) {
//             req.flash('erro', errors.array());
//             return res.redirect("/configuracoesV");
//         }

//         const vendedorExistente = await VendedorModel.buscarPorCNPJ(cnpj);
//         if (vendedorExistente && vendedorExistente.id !== parseInt(id)) {
//             req.flash('erro', 'Este CNPJ já está cadastrado para outro vendedor.');
//             return res.redirect("/configuracoesV");
//         }

//         const usuarioExistente = await UsuarioModel.findByEmail(email);
//         if (usuarioExistente && usuarioExistente.id !== req.session.usuario.id) {
//             req.flash('erro', 'Este email já está cadastrado');
//             return res.redirect("/configuracoes");
//         }

//         // Atualizar informações do usuário
//         await UsuarioModel.atualizar(req.session.usuario.id, {
//             nome_completo,
//             email,
//             Celular: celular,
//             data_nascimento
//         });

//         // Atualizar informações específicas do vendedor
//         await VendedorModel.atualizar(id, {
//             CNPJ: cnpj,
//             RazaoSocial: razao_social,
//             NomeFantasia: nome_fantasia
//         });

//         req.flash('sucesso', 'Informações atualizadas com sucesso!');
//         return res.redirect("/contaVendedor");
//     } catch (error) {
//         console.error("Erro ao editar vendedor:", error);
//         req.flash('erro', 'Erro ao atualizar informações. Tente novamente.');
//         return res.redirect("/configuracoesV");
//     }
// },

editarVendedor: async (req, res) => {
    try {
        const { id } = req.params;
        const { nome_completo, email, celular, data_nascimento, cnpj } = req.body;

        
        const usuarioUpdates = {};
        const vendedorUpdates = {};
        
        if (nome_completo) usuarioUpdates.nome_completo = nome_completo;
        if (email) usuarioUpdates.email = email;
        if (celular) usuarioUpdates.Celular = celular;
        if (data_nascimento) usuarioUpdates.data_nascimento = data_nascimento;
        if (cnpj) vendedorUpdates.CNPJ = cnpj;

        
        if (Object.keys(usuarioUpdates).length > 0) {
            await UsuarioModel.atualizar(req.session.usuario.id, usuarioUpdates);
        }
        
        if (Object.keys(vendedorUpdates).length > 0) {
            await VendedorModel.atualizar(id, vendedorUpdates);
        }

        req.flash('sucesso', 'Informações atualizadas com sucesso!');
        return res.redirect("/contaVendedor");
    } catch (error) {
        console.error("Erro ao editar vendedor:", error);
        req.flash('erro', 'Erro ao atualizar informações. Tente novamente.');
        return res.redirect("/configuracoesV");
    }
},

exibirConfiguracoes: async (req, res) => {
    try {
       
        const usuario = await UsuarioModel.findId(req.session.usuario.id);
        
       
        const vendedor = await VendedorModel.buscarPorUsuarioId(req.session.usuario.id);
        
        
        const dadosUsuario = {
            ...usuario,
            CNPJ: vendedor ? vendedor.CNPJ : null
        };
        
       
        res.render("pages/Conta-vendedor/configuracoesV", {
            usuario: dadosUsuario, 
            erros: req.flash('erro') || [],
            sucesso: req.flash('sucesso') || []
        });
    } catch (error) {
        console.error("Erro ao carregar configurações:", error);
        res.redirect("/contaVendedor");
    }
},


  autenticarVendedor: async (req, res) => {
    try {
      const { email, senha } = req.body;
      
      

      
      if (!email || !senha) {
        return res.render("pages/loginV", {
          dados: req.body,
           erros: [{ msg: "Email e senha são obrigatórios" }],
          sucesso: null
        });
      }
      
      
      const usuario = await UsuarioModel.buscarPorEmail(email);

      if (!usuario) {
            return res.render("pages/loginV", {
                dados: req.body,
                erros: [{ msg: "Email ou senha incorretos" }],
                sucesso: null
            });
        }

      // Verificar se o usuário é um cliente (não pode logar como vendedor)
      const cliente = await ClienteModel.buscarPorUsuarioId(usuario.id);
      if (cliente) {
        return res.render("pages/loginV", {
          dados: req.body,
          erros: [{ msg: "Esta conta está cadastrada como consumidor." }],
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
            return res.render("pages/loginV", { 
                dados: req.body,
                erros: [{ msg: "Email ou senha incorretos" }],
                sucesso: null
            });
        }

    
      const vendedor = await VendedorModel.buscarPorUsuarioId(usuario.id);
      
      if (!vendedor) {
        return res.render("pages/loginV", { 
          dados: req.body,
          erros: [{ msg: "Esta conta não está cadastrada como vendedor" }],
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
        isVendedor: true,
        vendedorId: vendedor.id
      };

     
      return res.redirect("/contaVendedor");
    } catch (error) {
      console.error("Erro no login:", error);
      res.render("pages/loginV", {
        dados: req.body,
        erros: [{ msg: error.message || "Erro interno. Tente novamente mais tarde." }],
        sucesso: null
      });
    }
  }
};