const UsuarioModel = require('../models/model-usuario');
const LogradouroModel = require('../models/model-logradouro');
const axios = require('axios');










module.exports = {
exibirEnderecos: async (req, res) => {
    try {
        const usuarioId = req.session.usuario.id;
        let enderecos = await LogradouroModel.findByUsuarioId(usuarioId);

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
                // Mesmo com erro, mantemos os dados básicos
                enderecos[i] = {
                    ...enderecos[i],
                    rua: '',
                    bairro: '',
                    cidade: '',
                    estado: ''
                };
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

// Processar edição via AJAX
processarEdicao: async (req, res) => {
    try {

        const usuarioId = req.session.usuario.id;
        const enderecoId = req.params.id;
        
        // Verifique os nomes exatos dos campos que estão vindo
        const { 
            nomeCompletoEndereco, 
            numeroCelularEndereco, 
            CEPEndereco, 
            numeroEndereco, 
            complementoEndereco 
        } = req.body;

        
        // Validação
        if (!CEPEndereco || !numeroEndereco) {
            
            return res.status(400).json({ 
                message: 'CEP e Número são campos obrigatórios',
                receivedData: req.body
            });
        }

        // Verificar se o endereço pertence ao usuário
        const enderecoExistente = await LogradouroModel.findById(enderecoId);
        
        
        if (!enderecoExistente || enderecoExistente.UsuarioId !== usuarioId) {
           
            return res.status(403).json({ 
                message: 'Endereço não encontrado ou não pertence a você' 
            });
        }

        // Atualizar o endereço
        const atualizado = await LogradouroModel.update(enderecoId, {
            Numero: numeroEndereco,
            CEP: CEPEndereco.replace(/\D/g, ''),
            Complemento: complementoEndereco || null,
            NomeDestinatario: nomeCompletoEndereco || null,
            CelularDestinatario: numeroCelularEndereco || null
        });

      

        if (atualizado) {
            res.json({ success: true, message: 'Endereço atualizado com sucesso!' });
        } else {
            res.status(500).json({ message: 'Erro ao atualizar endereço' });
        }
        
    } catch (error) {
        
        res.status(500).json({ message: 'Erro ao editar endereço' });
    }
},


definirComoPrincipal: async (req, res) => {
    try {
        const usuarioId = req.session.usuario.id;
        const enderecoId = req.params.id;
        
        await LogradouroModel.setAsPrincipal(enderecoId, usuarioId);
        
        req.flash('sucesso', 'Endereço definido como principal!');
        res.redirect('/enderecos');
    } catch (error) {
        console.error('Erro ao definir endereço principal:', error);
        req.flash('erro', 'Erro ao definir endereço principal');
        res.redirect('/enderecos');
    }
},

excluirEndereco: async (req, res) => {
    try {
        console.log('🗑️ Tentando excluir endereço ID:', req.params.id);
        
        const usuarioId = req.session.usuario.id;
        const enderecoId = req.params.id;
        
        // Verificar se o endereço existe e pertence ao usuário
        const endereco = await LogradouroModel.findById(enderecoId);
        
        if (!endereco) {
            console.log('❌ Endereço não encontrado');
            return res.status(404).json({ 
                success: false, 
                message: 'Endereço não encontrado' 
            });
        }
        
        if (endereco.UsuarioId !== usuarioId) {
            console.log('❌ Endereço não pertence ao usuário');
            return res.status(403).json({ 
                success: false, 
                message: 'Este endereço não pertence a você' 
            });
        }
        
        // Verificar se é o endereço principal
        if (endereco.is_principal) {
            console.log('❌ Tentativa de excluir endereço principal');
            return res.status(400).json({ 
                success: false, 
                message: 'Não é possível excluir o endereço principal' 
            });
        }
        
        // Excluir o endereço
        const excluido = await LogradouroModel.delete(enderecoId);
        
        if (excluido) {
            console.log('✅ Endereço excluído com sucesso');
            return res.status(200).json({ 
                success: true, 
                message: 'Endereço excluído com sucesso!' 
            });
        } else {
            console.log('❌ Erro ao excluir endereço');
            return res.status(500).json({ 
                success: false, 
                message: 'Erro ao excluir endereço' 
            });
        }
        
    } catch (error) {
        console.error('💥 Erro ao excluir endereço:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'Erro interno do servidor' 
        });
    }
},

// No enderecosController.js - função adicionarEndereco
adicionarEndereco: async (req, res) => {
    try {
        console.log('📍 Dados recebidos para CRIAR:', req.body);
        
        const usuarioId = req.session.usuario.id;
        const { nomeCompletoEndereco, numeroCelularEndereco, CEPEndereco, numeroEndereco, complementoEndereco } = req.body;

        if (!CEPEndereco || !numeroEndereco) {
            return res.status(400).json({ 
                success: false,
                message: 'CEP e Número são campos obrigatórios' 
            });
        }

        await LogradouroModel.create({
            Numero: numeroEndereco,
            CEP: CEPEndereco.replace(/\D/g, ''),
            Complemento: complementoEndereco || null,
            NomeDestinatario: nomeCompletoEndereco || null,
            CelularDestinatario: numeroCelularEndereco || null,
            UsuarioId: usuarioId
        });

        // ✅ Retorne status 200 com success: true
        res.status(200).json({ 
            success: true, 
            message: 'Endereço adicionado com sucesso!' 
        });

    } catch (error) {
        console.error('Erro ao adicionar endereço:', error);
        res.status(500).json({ 
            success: false,
            message: 'Erro ao adicionar endereço' 
        });
    }
},
};


