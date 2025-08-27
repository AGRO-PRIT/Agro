
// controllers/vendedoresController.js
const UsuarioModel = require('../models/model-usuario');
const VendedorModel = require('../models/model-vendedor');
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
      .isLength({ min: 6 })
      .withMessage('A senha deve ter pelo menos 6 caracteres!'),
    body('cnpj')
      .notEmpty()
      .withMessage('CNPJ é obrigatório para vendedores'), 
    body('data_nascimento')
      .notEmpty()
      .withMessage('Data de nascimento é obrigatória')
      .isDate()
      .withMessage('Data de nascimento inválida'),

  ],

  // Cadastrar novo vendedor
  cadastrarVendedor: async (req, res) => {
    try {

      const { nome_completo, email, senha, cnpj, data_nascimento  } = req.body;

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
        return res.render("pages/cadastre-seV", {
          dados: req.body,
          erros: [{ msg: "Por favor, insira seu nome completo (nome e sobrenome)." }],
          sucesso: null
        });
      }
      
      // Verificar se email já existe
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

      try {
            await VendedorModel.create({
                UsuarioId: usuarioId,
                CNPJ: cnpj
            });
        } catch (error) {
            // Se falhar aqui, precisamos remover o usuário criado para evitar inconsistência
            await UsuarioModel.remover(usuarioId);
            throw error; // Re-lança o erro para ser capturado no catch externo
        }

         // ENVIAR E-MAIL DE VERIFICAÇÃO AUTOMATICAMENTE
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

        // Redirecionar com mensagem de verificação
        req.flash('sucesso', 'Cadastro realizado! Verifique seu e-mail para ativar sua conta.');
        return res.redirect("/loginV");

      } catch (emailError) {
        console.error('Erro ao enviar e-mail de verificação:', emailError);
        // Mesmo com erro no e-mail, o cadastro foi bem sucedido
        req.flash('sucesso', 'Cadastro realizado! Mas houve um erro ao enviar o e-mail de verificação.');
        return res.redirect("/loginV");
      }

    } catch (error) {
      console.error("Erro ao cadastrar vendedor:", error);
      if (error.code === 'ER_DUP_ENTRY' && error.sqlMessage.includes('vendedores.CNPJ')) {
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

// Adicionar este método ao vendedoresController.js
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

        // Criar objetos com apenas os campos que foram enviados
        const usuarioUpdates = {};
        const vendedorUpdates = {};
        
        if (nome_completo) usuarioUpdates.nome_completo = nome_completo;
        if (email) usuarioUpdates.email = email;
        if (celular) usuarioUpdates.Celular = celular;
        if (data_nascimento) usuarioUpdates.data_nascimento = data_nascimento;
        if (cnpj) vendedorUpdates.CNPJ = cnpj;

        // Atualizar apenas se houver campos para atualizar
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
        // 1. Buscar dados do usuário
        const usuario = await UsuarioModel.findId(req.session.usuario.id);
        
        // 2. Buscar dados do cliente
        const vendedor = await VendedorModel.buscarPorUsuarioId(req.session.usuario.id);
        
        // 3. Combinar os dados (opcional)
        const dadosUsuario = {
            ...usuario,
            CNPJ: vendedor ? vendedor.CNPJ : null
        };
        
        // 4. Renderizar a página com os dados
        res.render("pages/Conta-vendedor/configuracoesV", {
            usuario: dadosUsuario, // Passa os dados combinados
            erros: req.flash('erro') || [],
            sucesso: req.flash('sucesso') || []
        });
    } catch (error) {
        console.error("Erro ao carregar configurações:", error);
        res.redirect("/contaVendedor");
    }
},

  // Autenticar vendedor
  autenticarVendedor: async (req, res) => {
    try {
      const { email, senha } = req.body;
      
      

      // Validação básica dos campos
      if (!email || !senha) {
        return res.render("pages/loginV", {
          dados: req.body,
           erros: [{ msg: "Email e senha são obrigatórios" }],
          sucesso: null
        });
      }
      
      // Buscar usuário
      const usuario = await UsuarioModel.buscarPorEmail(email);
      
      if (!usuario) {
            return res.render("pages/loginV", {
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
            return res.render("pages/loginV", { 
                dados: req.body,
                erros: [{ msg: "Email ou senha incorretos" }],
                sucesso: null
            });
        }

      // Verificar se é vendedor
      const vendedor = await VendedorModel.buscarPorUsuarioId(usuario.id);
      
      if (!vendedor) {
        return res.render("pages/loginV", { 
          dados: req.body,
          erros: [{ msg: "Esta conta não está cadastrada como vendedor" }],
          sucesso: null
        });
      }

      // Criar sessão
      req.session.usuario = {
        id: usuario.id,
        email: usuario.Email,
        nome: usuario.NomeCompleto,
        isVendedor: true,
        vendedorId: vendedor.id
      };

      // Redirecionar para conta do vendedor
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