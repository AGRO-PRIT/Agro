// controllers/usuariosController.js
const UsuarioModel = require('../models/model-usuario');
const bcrypt = require('bcryptjs');
const moment = require("moment")
const { body, validationResult } = require("express-validator")

module.exports = {
  
  

cadastrarUsuarioNormal: async (req, res) => {
    try {
      const { nome_completo, email, senha, data_nascimento } = req.body;
      
      // Verificar se email já existe
      const usuarioExistente = await UsuarioModel.findByEmail(email);
      if (usuarioExistente) {
        return res.render("pages/cadastre-se", {
          dados: req.body,
          erros: [{ msg: "Este email já está cadastrado" }],
          sucesso: null,
          dadosNotificacao: {
            titulo: "Erro ao cadastrar usuário",
            mensagem: "Este email já está cadastrado",
            tipo: "error"
          }
        });
      }
      
      if (!nome_completo || nome_completo.trim().split(' ').length < 2) {
        return res.render("pages/cadastre-se", {
            dados: req.body,
            erros: [{ msg: "Por favor, insira seu nome completo (nome e sobrenome)." }],
            sucesso: null
        });
      }


      if (!data_nascimento) {
        return res.render("pages/cadastre-se", {
          dados: req.body,
          erros: [{ msg: "Data de nascimento é obrigatória" }],
          sucesso: null
        });
      }

      const dataNascimento = new Date(data_nascimento);
      const hoje = new Date();
      
      // Verifica se a data é válida
      if (isNaN(dataNascimento.getTime())) {
        return res.render("pages/cadastre-se", {
          dados: req.body,
          erros: [{ msg: "Data de nascimento inválida" }],
          sucesso: null
        });
      }
      
      // Cálculo preciso da idade
      const dataLimite = new Date(
        hoje.getFullYear() - 18,
        hoje.getMonth(),
        hoje.getDate() + 1
      );
      
      if (dataNascimento > dataLimite) {
        return res.render("pages/cadastre-se", {
          dados: req.body,
          erros: [{ msg: "Você deve ter 18 anos ou mais para se cadastrar." }],
          sucesso: null
        });
      }


       // Criar o usuário
        const usuarioId = await UsuarioModel.create({
            NomeCompleto: nome_completo,
            Email: email,
            Senha: await bcrypt.hash(senha, 10),
            DataNascimento: data_nascimento,
            EmailVerificado: 0
        });

        // Enviar e-mail de verificação automaticamente após cadastro
        const token = gerarToken({ 
            id: usuarioId, 
            email: email,
            purpose: 'email_verification' 
        });

        const linkVerificacao = `${process.env.BASE_URL}/email/verificar?token=${token}`;
        
        await enviarEmail({
            to: email,
            subject: 'Verifique seu e-mail - AgroBox',
            html: `Clique <a href="${linkVerificacao}">aqui</a> para verificar seu e-mail`
        });

        // Redirecionar para página de verificação
        res.render("pages/email-nao-verificado", {
            email: email,
            erros: [],
            sucesso: "Cadastro realizado! Verifique seu e-mail para ativar sua conta.",
            dadosNotificacao: {
            titulo: "Cadastro realizado!",
            mensagem: "Verifique seu e-mail para ativar sua conta.",
            tipo: "success"
          }
        });

    } catch (e) {
        console.error(e);
        res.render("pages/cadastre-se", {
            dados: req.body,
            erros: [{ msg: "Erro ao cadastrar usuário. Tente novamente." }],
            sucesso: null,
            dadosNotificacao: {
            titulo: "Erro ao cadastrar usuário",
            mensagem: "Tente novamente.",
            tipo: "error"
          }
        });
    }
},
      
  //     // Criar o usuário
  //     await UsuarioModel.create({
  //       NomeCompleto: nome_completo,
  //       Email: email,
  //        Senha: await bcrypt.hash(senha, 10),
  //        DataNascimento: data_nascimento
  //     });
      
  //     // Redirecionar para login com mensagem de sucesso
  //     // Após criar o usuário:
  //     req.flash('sucesso', 'Cadastro realizado com sucesso! Faça login para continuar.');
  //     res.redirect("/login");
  //   } catch (e) {
  //     console.error(e);
  //     res.render("pages/cadastre-se", {
  //       dados: req.body,
  //       erros: [{ msg: "Erro ao cadastrar usuário. Tente novamente." }],
  //       sucesso: null
  //     });
  //   }
  // },

autenticarUsuario: async (req, res) => {
    try {
        const { email, senha } = req.body;
        
        const usuario = await UsuarioModel.buscarPorEmail(email);
        
         if (!usuario) {
            return res.render("pages/login", {
                dados: { email }, // Mantém o email preenchido
                erros: [{ msg: "Email não cadastrado. Verifique ou crie uma conta." }],
                sucesso: null,
                 dadosNotificacao: {
                    titulo: "Falha no login",
                    mensagem: "Email não cadastrado. Verifique ou crie uma conta.",
                    tipo: "error"
                }
            });
        }
      
        // Verificar se o e-mail está verificado
        const emailVerificado = parseInt(usuario.EmailVerificado);
        if (!usuario.EmailVerificado !== 1) {
            return res.render("pages/email-nao-verificado", {
                email: usuario.Email,
                erros: [{ msg: "Seu e-mail ainda não foi verificado. Verifique sua caixa de entrada." }],
                dadosNotificacao: { 
                    titulo: "E-mail não verificado",
                    mensagem: "Seu e-mail ainda não foi verificado. Verifique sua caixa de entrada.",
                    tipo: "warning"
                }
            });
        }

        const senhaCorreta = await bcrypt.compare(senha, usuario.Senha);
        
         if (!senhaCorreta) {
            return res.render("pages/login", {
                dados: { email }, // Mantém o email preenchido
                erros: [{ msg: "Senha incorreta. Tente novamente." }],
                sucesso: null,
                dadosNotificacao: { 
                    titulo: "Senha incorreta", 
                    mensagem: "Tente novamente.",
                    tipo: "error"
                }
            });
        }

//         // Se chegou aqui, login foi bem-sucedido
//         req.session.usuario = {
//             id: usuario.id,
//             email: usuario.Email,
//             nome: usuario.NomeCompleto
//         };

//         req.session.logado = 1; 
//         res.redirect("/contaConsumidor");

//     } catch (error) {
//         console.error("Erro no login:", error);
//         res.render("pages/login", {
//             erro: "Erro interno. Tente novamente mais tarde.",
//             sucesso: null,
//              dadosNotificacao: { 
//                 titulo: "Erro interno",
//                 mensagem: "Tente novamente mais tarde.",
//                 tipo: "error"
//             }
//         });
//     }
// },

        // ✅ DETERMINAR SE É CLIENTE OU VENDEDOR
        // Você precisa de uma maneira de identificar o tipo de usuário
        const isVendedor = await ehVendedor(usuario.id); // ← Função que você precisa criar
        const isCliente = !isVendedor; // Ou outra lógica que você tenha

        // Sessão com informações do tipo de usuário
        req.session.usuario = {
            id: usuario.id,
            email: usuario.Email,
            nome: usuario.NomeCompleto,
            isCliente: isCliente,
            isVendedor: isVendedor
        };

        req.session.logado = 1; 
        
       
        if (isVendedor) {
            res.redirect("/contaVendedor");
        } else if (isCliente) {
            res.redirect("/contaConsumidor");
        } else {
            // Caso não seja nenhum (não deveria acontecer)
            res.redirect("/");
        }

    } catch (error) {
        console.error("Erro no login:", error);
        res.render("pages/login", {
            dados: { email: req.body.email },
            erros: [{ msg: "Erro interno. Tente novamente mais tarde." }],
            sucesso: null,
            dadosNotificacao: { 
                titulo: "Erro interno",
                mensagem: "Tente novamente mais tarde.",
                tipo: "error"
            }
        });
    }
},



  // Logout
  logout: (req, res) => {
    req.session.destroy(() => {
      res.redirect("/");
    });
  }
};

