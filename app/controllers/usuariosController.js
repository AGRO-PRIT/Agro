// controllers/usuariosController.js
const UsuarioModel = require('../models/model-usuario');
const bcrypt = require('bcryptjs');

module.exports = {

cadastrarUsuarioNormal: async (req, res) => {
  try {
        const { nome_completo, email, senha } = req.body;
        
        // Objeto para agrupar erros (igual aos outros controllers)
        const erros = {};
        const dados = req.body || {}; 

        // 1. Validação do Email (mantém igual, mas armazena no objeto)
        const usuarioExistente = await UsuarioModel.buscarPorEmail(email);
        if (usuarioExistente) {
            erros.email = "Este email já está cadastrado";
        }

        // 2. Validação do Nome (mantém a lógica, mas armazena no objeto)
        if (!nome_completo || nome_completo.trim().split(' ').length < 2) {
            erros.nome_completo = "Por favor, insira nome e sobrenome.";
        }

        // 3. Se existirem erros, retorna todos JUNTOS
        if (Object.keys(erros).length > 0) {
            return res.render("pages/cadastre-se", {
                dados,
                erro: erros, // Agora é um objeto { email: "...", nome_completo: "..." }
                sucesso: null
            });
        }

        // 4. Se não houver erros, cria o usuário (o resto não muda)
        await UsuarioModel.create({
            NomeCompleto: nome_completo,
            Email: email,
            Senha: senha
        });

        req.flash('sucesso', 'Cadastro realizado com sucesso! Faça login para continuar.');
        res.redirect("/login");

    } catch (e) {
        console.error(e);
        res.render("pages/cadastre-se", {
            dados: req.body || {},
            erro: { geral: "Erro ao cadastrar usuário. Tente novamente." }, // Mantém como objeto
            sucesso: null
        });
    }
  },


  //   try {
  //     const { nome_completo, email, senha } = req.body;
  //     const errosFormatados = {};

  //     // Verificar se email já existe
  //     const usuarioExistente = await UsuarioModel.buscarPorEmail(email);
  //     if (usuarioExistente) {
  //       return res.render("pages/cadastre-se", {
  //         dados: req.body,
  //         erro: "Este email já está cadastrado",
  //         sucesso: null
  //       });
  //     }
      
  //     if (!nome_completo || nome_completo.trim().split(' ').length < 2) {
  //       return res.render("pages/cadastre-se", {
  //           dados: req.body,
  //           erro: "Por favor, insira seu nome completo (nome e sobrenome).",
  //           sucesso: null
  //       });
  //     }

  //     // Criar o usuário
  //     await UsuarioModel.create({
  //       NomeCompleto: nome_completo,
  //       Email: email,
  //       Senha: senha
  //     });
      

  //     // Após criar o usuário:

  //     req.flash('sucesso', 'Cadastro realizado com sucesso! Faça login para continuar.');

  //     res.redirect("/login");
  //   } catch (e) {
  //     console.error(e);
  //     res.render("pages/cadastre-se", {
  //       dados: req.body,
  //       erro: "Erro ao cadastrar usuário. Tente novamente.",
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
                erro: "Email ou senha incorretos",
                sucesso: null
            });
        }
        
        const senhaCorreta = await bcrypt.compare(senha, usuario.Senha);
        
        if (!senhaCorreta) {
            return res.render("pages/login", {
                erro: "Email ou senha incorretos",
                sucesso: null
            });
        }

        const cliente = await ClienteModel.buscarPorUsuarioId(usuario.id);
        
        if (!cliente) {
            return res.render("pages/login", {
                erro: "Esta conta não está cadastrada como cliente",
                sucesso: null
            });
        }

        // Se chegou aqui, login foi bem-sucedido
        req.session.usuario = {
            id: usuario.id,
            email: usuario.Email,
            nome: usuario.NomeCompleto
        };

        res.redirect("/contaConsumidor");

    } catch (error) {
        console.error("Erro no login:", error);
        res.render("pages/login", {
            erro: "Erro interno. Tente novamente mais tarde.",
            sucesso: null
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
