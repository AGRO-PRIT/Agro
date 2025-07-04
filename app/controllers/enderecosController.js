const UsuarioModel = require('../models/model-usuario');
const LogradouroModel = require('../models/model-logradouro');
const axios = require('axios');


// module.exports = {
//   // Exibir endereços do usuário
//   exibirEnderecos: async (req, res) => {
//     try {
//       const usuarioId = req.session.usuario.id;
      
//       // Buscar endereço do usuário
//       const usuario = await UsuarioModel.findId(usuarioId);
//       let endereco = null;
      
//       if (usuario.LogradouroId) {
//         endereco = await LogradouroModel.findById(usuario.LogradouroId);
//       }
      
//       res.render('pages/Conta-consumidor/enderecos', {
//         usuario,
//         endereco,
//         erros: null,
//         sucesso: req.flash('sucesso') || null
//       });
//     } catch (error) {
//       console.error('Erro ao carregar endereços:', error);
//       res.render('pages/Conta-consumidor/enderecos', {
//         erros: [{ msg: 'Erro ao carregar endereços' }],
//         sucesso: null
//       });
//     }
//   },
  
module.exports = {
  exibirEnderecos: async (req, res) => {
    try {
      const usuarioId = req.session.usuario.id;
      const usuario = await UsuarioModel.findId(usuarioId);
      
      // Inicializa endereco como null
      let endereco = null;

      if (usuario && usuario.LogradouroId) {
        const logradouro = await LogradouroModel.findById(usuario.LogradouroId);
        
        if (logradouro) {
          try {
            const viaCepResponse = await axios.get(`https://viacep.com.br/ws/${logradouro.CEP}/json/`);
            const dadosCep = viaCepResponse.data;
            
            endereco = {
              ...logradouro,
              rua: dadosCep.logradouro,
              bairro: dadosCep.bairro,
              cidade: dadosCep.localidade,
              estado: dadosCep.uf
            };
          } catch (cepError) {
            console.error('Erro ao consultar ViaCEP:', cepError);
            // Se der erro na consulta do CEP, mostra pelo menos os dados básicos
            endereco = logradouro;
          }
        }
      }

      res.render('pages/Conta-consumidor/enderecos', {
        usuario: usuario || null,
        endereco: endereco, // Garante que endereco será definido (mesmo que null)
        erros: null,
        sucesso: req.flash('sucesso') || null
      });
    } catch (error) {
      console.error('Erro ao carregar endereços:', error);
      res.render('pages/Conta-consumidor/enderecos', {
        usuario: null,
        endereco: null,
        erros: [{ msg: 'Erro ao carregar endereços' }],
        sucesso: null
      });
    }
  },
  
  
  // exibirEnderecos: async (req, res) => {
  //   try {
  //     const usuarioId = req.session.usuario.id;
  //     const usuario = await UsuarioModel.findId(usuarioId);
  //     let enderecoCompleto = null;

  //     if (usuario.LogradouroId) {
  //       const logradouro = await LogradouroModel.findById(usuario.LogradouroId);
        
  //       // Consultar ViaCEP para obter dados completos
  //       if (logradouro) {
  //         const viaCepResponse = await axios.get(`https://viacep.com.br/ws/${logradouro.CEP}/json/`);
  //         const dadosCep = viaCepResponse.data;
          
  //         enderecoCompleto = {
  //           ...logradouro,
  //           rua: dadosCep.logradouro,
  //           bairro: dadosCep.bairro,
  //           cidade: dadosCep.localidade,
  //           estado: dadosCep.uf
  //         };
  //       }
  //     }

  //     res.render('pages/Conta-consumidor/enderecos', {
  //       usuario,
  //       endereco: enderecoCompleto,
  //       erros: null,
  //       sucesso: req.flash('sucesso') || null
  //     });
  //   } catch (error) {
  //     console.error('Erro ao carregar endereços:', error);
  //     res.render('pages/Conta-consumidor/enderecos', {
  //       erros: [{ msg: 'Erro ao carregar endereços' }],
  //       sucesso: null
  //     });
  //   }
  // },

 adicionarEndereco: async (req, res) => {
    try {
      const usuarioId = req.session.usuario.id;
      const { 
        nomeCompletoEndereco, 
        numeroCelularEndereco,
        CEPEndereco,
        numeroEndereco,
        complementoEndereco
      } = req.body;

      // Validar dados
      if (!nomeCompletoEndereco || !CEPEndereco || !numeroEndereco) {
        return res.render('pages/Conta-consumidor/enderecos', {
          erros: [{ msg: 'Preencha todos os campos obrigatórios' }],
          sucesso: null
        });
      }

      // Criar logradouro (apenas com CEP, número e complemento)
      const logradouroId = await LogradouroModel.create({
        Numero: numeroEndereco,
        CEP: CEPEndereco.replace(/\D/g, ''),
        Complemento: complementoEndereco || null
      });

      // Atualizar usuário
      await UsuarioModel.atualizarLogradouro(usuarioId, logradouroId);
      await UsuarioModel.atualizar(usuarioId, {
        nome_completo: nomeCompletoEndereco,
        Celular: numeroCelularEndereco
      });

      req.flash('sucesso', 'Endereço cadastrado com sucesso!');
      res.redirect('/enderecos');
    } catch (error) {
      console.error('Erro ao cadastrar endereço:', error);
      res.render('pages/Conta-consumidor/enderecos', {
        erros: [{ msg: 'Erro ao cadastrar endereço' }],
        sucesso: null
      });
    }
  }
};