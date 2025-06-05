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
        hoje.getDate() + 1 // Adiciona 1 dia para garantir o limite correto
      );
      
      if (dataNascimento > dataLimite) {
        return res.render("pages/cadastre-se", {
          dados: req.body,
          erros: [{ msg: "Você deve ter 18 anos ou mais para se cadastrar." }],
          sucesso: null
        });
      }


      
      // Criar o usuário
      await UsuarioModel.create({
        NomeCompleto: nome_completo,
        Email: email,
         Senha: await bcrypt.hash(senha, 10),
         DataNascimento: data_nascimento
      });
      
      // Redirecionar para login com mensagem de sucesso
      // Após criar o usuário:
      req.flash('sucesso', 'Cadastro realizado com sucesso! Faça login para continuar.');
      res.redirect("/login");
    } catch (e) {
      console.error(e);
      res.render("pages/cadastre-se", {
        dados: req.body,
        erros: [{ msg: "Erro ao cadastrar usuário. Tente novamente." }],
        sucesso: null
      });
    }
  },

autenticarUsuario: async (req, res) => {
    try {
        const { email, senha } = req.body;
        
        const usuario = await UsuarioModel.buscarPorEmail(email);
        
         if (!usuario) {
            return res.render("pages/login", {
                dados: { email }, // Mantém o email preenchido
                erros: [{ msg: "Email não cadastrado. Verifique ou crie uma conta." }],
                sucesso: null
            });
        }
        
        const senhaCorreta = await bcrypt.compare(senha, usuario.Senha);
        
         if (!senhaCorreta) {
            return res.render("pages/login", {
                dados: { email }, // Mantém o email preenchido
                erros: [{ msg: "Senha incorreta. Tente novamente." }],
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

