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










  
// module.exports = {
//   exibirEnderecos: async (req, res) => {
//     try {
//       const usuarioId = req.session.usuario.id;
      
//       // Busca o endereço pelo UsuarioId
//       let endereco = await LogradouroModel.findByUsuarioId(usuarioId);

//       if (endereco) {
//         try {
//           const viaCepResponse = await axios.get(`https://viacep.com.br/ws/${endereco.CEP}/json/`);
//           const dadosCep = viaCepResponse.data;
          
//           endereco = {
//             ...endereco,
//             rua: dadosCep.logradouro,
//             bairro: dadosCep.bairro,
//             cidade: dadosCep.localidade,
//             estado: dadosCep.uf
//           };
//         } catch (cepError) {
//           console.error('Erro ao consultar ViaCEP:', cepError);
//           // Mantém os dados básicos se a consulta ao ViaCEP falhar
//         }
//       }

//       res.render('pages/Conta-consumidor/enderecos', {
//         endereco: endereco,
//         erros: null,
//         sucesso: req.flash('sucesso') || null
//       });
//     } catch (error) {
//       console.error('Erro ao carregar endereços:', error);
//       res.render('pages/Conta-consumidor/enderecos', {
//         endereco: null,
//         erros: [{ msg: 'Erro ao carregar endereços' }],
//         sucesso: null
//       });
//     }
//   },

//  adicionarEndereco: async (req, res) => {
//   try {
//     const usuarioId = req.session.usuario.id;
//     const { CEPEndereco, numeroEndereco, complementoEndereco } = req.body;

//     if (!CEPEndereco || !numeroEndereco) {
//       return res.render('pages/Conta-consumidor/enderecos', {
//         erros: [{ msg: 'CEP e Número são campos obrigatórios' }],
//         sucesso: null
//       });
//     }

//     // Sempre adiciona um novo endereço
//     await LogradouroModel.create({
//       Numero: numeroEndereco,
//       CEP: CEPEndereco.replace(/\D/g, ''),
//       Complemento: complementoEndereco || null,
//       UsuarioId: usuarioId
//     });

//     req.flash('sucesso', 'Endereço adicionado com sucesso!');
//     res.redirect('/enderecos');
//   } catch (error) {
//     console.error('Erro ao adicionar endereço:', error);
//     res.render('pages/Conta-consumidor/enderecos', {
//       erros: [{ msg: 'Erro ao adicionar endereço' }],
//       sucesso: null
//     });
//   }
// }
// };








module.exports = {
  exibirEnderecos: async (req, res) => {
    try {
      const usuarioId = req.session.usuario.id;

      // Busca TODOS os endereços do usuário
      let enderecos = await LogradouroModel.findByUsuarioId(usuarioId);

      // Consulta ViaCEP para cada endereço
      for (let i = 0; i < enderecos.length; i++) {
        try {
          const viaCepResponse = await axios.get(`https://viacep.com.br/ws/${enderecos[i].CEP}/json/`);
          const dadosCep = viaCepResponse.data;

          enderecos[i] = {
            ...enderecos[i],
            rua: dadosCep.logradouro,
            bairro: dadosCep.bairro,
            cidade: dadosCep.localidade,
            estado: dadosCep.uf
          };
        } catch (cepError) {
          console.error('Erro no ViaCEP:', cepError);
        }
      }

      res.render('pages/Conta-consumidor/enderecos', {
        usuario: req.session.usuario,
        enderecos: enderecos,
        erros: null,
        sucesso: req.flash('sucesso') || null
      });
    } catch (error) {
      console.error('Erro ao carregar endereços:', error);
      res.render('pages/Conta-consumidor/enderecos', {
        usuario: req.session.usuario,
        enderecos: [],
        erros: [{ msg: 'Erro ao carregar endereços' }],
        sucesso: null
      });
    }
  },

  adicionarEndereco: async (req, res) => {
    try {
      const usuarioId = req.session.usuario.id;
      const { CEPEndereco, numeroEndereco, complementoEndereco, nomeCompletoEndereco, numeroCelularEndereco } = req.body;

      if (!CEPEndereco || !numeroEndereco) {
        return res.render('pages/Conta-consumidor/enderecos', {
          usuario: req.session.usuario,
          enderecos: [],
          erros: [{ msg: 'CEP e Número são campos obrigatórios' }],
          sucesso: null
        });
      }

      // SEM UPDATE! Apenas cria novo endereço:
      await LogradouroModel.create({
        Numero: numeroEndereco,
        CEP: CEPEndereco.replace(/\D/g, ''),
        Complemento: complementoEndereco || null,
        NomeDestinatario: nomeCompletoEndereco || null,
        CelularDestinatario: numeroCelularEndereco || null,
        UsuarioId: usuarioId
      });

      req.flash('sucesso', 'Endereço adicionado com sucesso!');
      res.redirect('/enderecos');
    } catch (error) {
      console.error('Erro ao adicionar endereço:', error);
      res.render('pages/Conta-consumidor/enderecos', {
        usuario: req.session.usuario,
        enderecos: [],
        erros: [{ msg: 'Erro ao adicionar endereço' }],
        sucesso: null
      });
    }
  }
};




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