
// controllers/clienteController.js
const UsuarioModel = require('../models/model-usuario');
const ClienteModel = require('../models/model-cliente');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const { body } = require('express-validator');
const { application } = require('express');

module.exports = {
  // Regras de validação para o formulário
  regrasValidacao: [
     body('nome_completo')
      .isLength({ min: 5, max: 100 })
      .withMessage('Nome deve conter de 5 a 100 caracteres!'),
    body('email').isEmail().withMessage('E-mail inválido!'),
   
    body('senha')
      .isLength({ min: 6 })
      .withMessage('A senha deve ter pelo menos 6 caracteres!'),
    body('cpf')
      .notEmpty()
      .withMessage('CPF é obrigatório para clientes'),
    body('data_nascimento')
      .notEmpty()
      .withMessage('Data de nascimento é obrigatória')
      .isDate()
      .withMessage('Data de nascimento inválida'),
  ],

  // Cadastrar novo cliente
  cadastrarCliente: async (req, res) => {
    try {

      const { nome_completo, email, senha, cpf, data_nascimento  } = req.body;

      // Validar os dados de entrada
      // const errors = validationResult(req);

      // if (!errors.isEmpty()) {
      //   return res.render("pages/cadastre-seV", {
      //     dados: req.body,
      //     erros: errors.array(),
      //     sucesso: null
      //   });
      // }

      // Validação adicional do nome completo
      if (!nome_completo || nome_completo.trim().split(' ').length < 2) {
        return res.render("pages/cadastre-se", {
          dados: req.body,
          erros: [{ msg: "Por favor, insira seu nome completo (nome e sobrenome)." }],
          sucesso: null
        });
      }
      
      // Verificar se email já existe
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
     
      
      // Criar o usuário
      const usuarioId = await UsuarioModel.create({
        NomeCompleto: nome_completo,
        Email: email,
        Senha: await bcrypt.hash(senha, 10),

        DataNascimento: data_nascimento
      });
      

       if (!usuarioId) {
            throw new Error("Falha ao criar usuário");
        }

        // 5. Criar o cliente (apenas com CPF)
        try {
            await ClienteModel.create({
                UsuarioId: usuarioId,
                CPF: cpf
            });
        } catch (error) {
            // Se falhar aqui, precisamos remover o usuário criado para evitar inconsistência
            await UsuarioModel.remover(usuarioId);
            throw error; // Re-lança o erro para ser capturado no catch externo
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
        return res.redirect("/login");

      } catch (emailError) {
        console.error('Erro ao enviar e-mail de verificação:', emailError);
        // Mesmo com erro no e-mail, o cadastro foi bem sucedido
        req.flash('sucesso', 'Cadastro realizado! Mas houve um erro ao enviar o e-mail de verificação.');
        return res.redirect("/login");
      }

    } catch (error) {
      console.error("Erro ao cadastrar cliente:", error);
      
      // Tratamento específico para erro de CPF duplicado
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

//         req.flash('sucesso', 'Cadastro realizado com sucesso! Faça login para continuar.');
//         return res.redirect("/login");

//     } catch (error) {
//         console.error("Erro ao cadastrar cliente:", error);
        
//         // Tratamento específico para erro de CPF duplicado
//         if (error.code === 'ER_DUP_ENTRY' && error.sqlMessage.includes('cliente.CPF')) {
//             return res.render("pages/cadastre-se", {
//                 dados: req.body,
//                 erros: [{ msg: "Este CPF já está cadastrado em nossa base de dados" }],
//                 sucesso: null
//             });
//         }
        
//         return res.render("pages/cadastre-se", {
//             dados: req.body,
//             erros: [{ msg: error.message || "Erro ao cadastrar cliente. Tente novamente." }],
//             sucesso: null, 
//               dadosNotificacao: {
//                   titulo: "Erro ao cadastrar cliente",
//                   mensagem: "Tente novamente.",
//                   tipo: "error"
//               }
//         });
//     }
// },

// Adicionar este método ao clientesController.js
// Adicione essas regras de validação no início do controller (junto com as outras)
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

// // Atualize o método editarCliente
// editarCliente: async (req, res) => {
//     try {
//         const { id } = req.params;
//         const { nome_completo, email, celular, data_nascimento, cpf } = req.body;
        

//         // Validar os dados de entrada
//         const errors = validationResult(req);
//         if (!errors.isEmpty()) {
//             req.flash('erro', errors.array());
//             return res.redirect("/configuracoes");
//         }

//         // Verificar se o CPF já existe (exceto para o próprio usuário)
//         const clienteExistente = await ClienteModel.buscarPorCPF(cpf);
//         if (clienteExistente && clienteExistente.id !== parseInt(id)) {
//             req.flash('erro', 'Este CPF já está cadastrado para outro cliente');
//             return res.redirect("/configuracoes");
//         }

//         // Verificar se o email já existe (exceto para o próprio usuário)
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

//         // Atualizar informações específicas do cliente
//         await ClienteModel.atualizar(id, { CPF: cpf });

//         req.flash('sucesso', 'Informações atualizadas com sucesso!');
//         return res.redirect("/configuracoes");
//     } catch (error) {
//         console.error("Erro ao editar cliente:", error);
//         req.flash('erro', 'Erro ao atualizar informações. Tente novamente.');
//         return res.redirect("/configuracoes");
//     }
// },


editarCliente: async (req, res) => {
    try {
        const { id } = req.params;
        const { nome_completo, email, celular, data_nascimento, cpf } = req.body;

        // Criar objetos com apenas os campos que foram enviados
        const usuarioUpdates = {};
        const clienteUpdates = {};
        
        if (nome_completo) usuarioUpdates.nome_completo = nome_completo;
        if (email) usuarioUpdates.email = email;
        if (celular) usuarioUpdates.Celular = celular;
        if (data_nascimento) usuarioUpdates.data_nascimento = data_nascimento;
        if (cpf) clienteUpdates.CPF = cpf;

        // Atualizar apenas se houver campos para atualizar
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

// Adicione este método para exibir a página de configurações
// exibirConfiguracoes: async (req, res) => {
//     try {
//         // 1. Buscar dados do usuário
//         const usuario = await UsuarioModel.findId(req.session.usuario.id);
        
//         // 2. Buscar dados do cliente
//         const cliente = await ClienteModel.buscarPorUsuarioId(req.session.usuario.id);
        
//         // 3. Renderizar a página com os dados
//         res.render("pages/configuracoes", {
//             usuario,
//             cliente,
//             erros: req.flash('erro'),
//             sucesso: req.flash('sucesso')
//         });
//     } catch (error) {
//         console.error("Erro ao carregar configurações:", error);
//         res.redirect("/contaConsumidor");
//     }
// },

exibirConfiguracoes: async (req, res) => {
    try {
        // 1. Buscar dados do usuário
        const usuario = await UsuarioModel.findId(req.session.usuario.id);
        
        // 2. Buscar dados do cliente
        const cliente = await ClienteModel.buscarPorUsuarioId(req.session.usuario.id);
        
        // 3. Combinar os dados (opcional)
        const dadosUsuario = {
            ...usuario,
            CPF: cliente ? cliente.CPF : null
        };
        
        // 4. Renderizar a página com os dados
        res.render("pages/Conta-consumidor/configuracoes", {
            usuario: dadosUsuario, // Passa os dados combinados
            erros: req.flash('erro') || [],
            sucesso: req.flash('sucesso') || []
        });
    } catch (error) {
        console.error("Erro ao carregar configurações:", error);
        res.redirect("/contaConsumidor");
    }
},

  // Autenticar cliente
  autenticarCliente: async (req, res) => {
    try {
      const { email, senha } = req.body;
      
      // Validação básica dos campos
      if (!email || !senha) {
        return res.render("pages/login", {
          dados: req.body,
          erros: [{ msg: "Email e senha são obrigatórios" }],
          sucesso: null
        });
      }
      
      // Buscar usuário
      const usuario = await UsuarioModel.buscarPorEmail(email);
      
      if (!usuario) {
        return res.render("pages/login", {
          dados: req.body,
          erros: [{ msg: "Email ou senha incorretos" }],
          sucesso: null
        });
      }


const emailVerificado = parseInt(usuario.EmailVerificado);
if (emailVerificado !== 1) {
    // ENVIAR E-MAIL AUTOMATICAMENTE AQUI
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
      
      // Verificar senha
      const senhaCorreta = await bcrypt.compare(senha, usuario.Senha);
      
      if (!senhaCorreta) {
        return res.render("pages/login", {
          dados: req.body,
          erros: [{ msg: "Email ou senha incorretos" }],
          sucesso: null
        });
      }

      // Verificar se é consumidor
      const cliente = await ClienteModel.buscarPorUsuarioId(usuario.id);
      
      if (!cliente) {
        return res.render("pages/login", {
          dados: req.body,
          erros: [{ msg: "Esta conta não está cadastrada como consumidor" }],
          sucesso: null
        });
      }

      // Criar sessão
      req.session.usuario = {
        id: usuario.id,
        email: usuario.Email,
        nome: usuario.NomeCompleto,
        isCliente: true,
         isVendedor: false, 
        clienteId: cliente.id
      };

      // Redirecionar para conta do cliente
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
