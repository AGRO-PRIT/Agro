
const LogradouroModel = require('../models/model-logradouro');
const axios = require('axios');

const checkoutController = {
   
    selecionarEndereco: async (req, res) => {
        try {
            if (!req.session.usuario) {
                return res.redirect('/login');
            }

            const usuarioId = req.session.usuario.id;
            
            // Buscar endereços do usuário
            let enderecos = await LogradouroModel.findByUsuarioId(usuarioId);

            // Buscar dados do CEP para cada endereço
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
                    enderecos[i] = {
                        ...enderecos[i],
                        rua: '',
                        bairro: '',
                        cidade: '',
                        estado: ''
                    };
                }
            }

            
            let enderecoSelecionado = null;
            const enderecoPrincipal = enderecos.find(end => end.is_principal);
            if (enderecoPrincipal) {
                enderecoSelecionado = enderecoPrincipal.id;
            }

            res.render('pages/finalizar-carrinho-endereco', {
                usuario: req.session.usuario,
                enderecos: enderecos,
                enderecoSelecionado: enderecoSelecionado,
                carrinho: req.session.carrinho || []
            });

        } catch (error) {
            console.error('Erro ao carregar página de checkout:', error);
            res.status(500).render('error', { error: 'Erro ao carregar página' });
        }
    },

    
    processarPagamento: async (req, res) => {
       
    },

    confirmacaoPedido: async (req, res) => {
        
    }
};

module.exports = checkoutController;