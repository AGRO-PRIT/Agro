const { MercadoPagoConfig, Preference } = require('mercadopago');
const planosController = require('./planosController');
const pool = require('../../config/pool-conexoes');

const client = new MercadoPagoConfig({ 
    accessToken: process.env.ACCESS_TOKEN,
    locale: 'pt-BR',
});

const preferenceClient = new Preference(client);

const PagamentoPlanoController = {

    // Criar preferência de pagamento para plano
    criarPreferenciaPlano: async (req, res) => {
        try {
            const { tipoPlano, mesesDuracao } = req.body;
            const usuarioId = req.session.usuario.id;
            
            // Verificar se é cliente
            if (!usuarioId || !req.session.usuario.isCliente) {
                return res.status(400).json({ 
                    success: false, 
                    error: 'Você precisa estar logado como cliente para assinar um plano' 
                });
            }

            // Definir preços dos planos
            const precos = {
                'Essencial': { mensal: 49.90, anual: 49.90 },
                'Equilíbrio': { mensal: 69.90, anual: 69.90 },
                'Vitalidade': { mensal: 59.90, anual: 59.90 }
            };

            if (!precos[tipoPlano]) {
                return res.status(400).json({ 
                    success: false, 
                    error: 'Tipo de plano inválido' 
                });
            }

            const duracao = mesesDuracao === 12 ? 'anual' : 'mensal';
            const valor = precos[tipoPlano][duracao];

            // Todos os planos agora são pagos

            const items = [{
                id: `plano_${tipoPlano.toLowerCase()}`,
                title: `Plano ${tipoPlano} - ${duracao === 'anual' ? 'Anual' : 'Mensal'}`,
                quantity: 1,
                unit_price: Number(valor),
                currency_id: 'BRL'
            }];

            const backUrls = {
                success: `${process.env.BASE_URL}/plano-feedback`,
                failure: `${process.env.BASE_URL}/plano-feedback`, 
                pending: `${process.env.BASE_URL}/plano-feedback`
            };

            const preferenceData = {
                items: items,
                back_urls: backUrls,
                auto_return: 'approved',
                external_reference: `${usuarioId}_${tipoPlano}_${mesesDuracao}`,
                
                payment_methods: {
                    excluded_payment_types: [
                        { id: 'ticket' }, 
                        { id: 'atm' }     
                    ],
                    installments: 12,     
                    default_installments: 1
                },

                shipments: {
                    mode: 'not_specified'
                },
                
                metadata: {
                    platform: 'AgroBox',
                    usuario_id: usuarioId.toString(),
                    tipo_plano: tipoPlano,
                    meses_duracao: mesesDuracao.toString()
                }
            };

            const response = await preferenceClient.create({ body: preferenceData });
            
            res.json({
                success: true,
                id: response.id,
                init_point: response.init_point,
            });

        } catch (error) {
            console.error('Erro ao criar preferência do plano:', error);
            res.status(500).json({ 
                success: false,
                error: 'Erro ao processar pagamento do plano' 
            });
        }
    },

    // Feedback do pagamento do plano
    feedbackPlano: async (req, res) => {
        try {
            console.log('✅ Feedback do plano recebido:', req.query);
            
            const { payment_id, status, external_reference, collection_status } = req.query;
            
            if (!external_reference) {
                console.log('❌ External reference não encontrado');
                return res.redirect('/premium?erro=referencia');
            }

            // Decodificar external_reference: usuarioId_tipoPlano_mesesDuracao
            const [usuarioId, tipoPlano, mesesDuracao] = external_reference.split('_');
            
            console.log('📋 Dados do pagamento do plano:', {
                payment_id,
                status, 
                usuarioId,
                tipoPlano,
                mesesDuracao,
                collection_status
            });

            if (status === 'approved') {
                // Desativar planos anteriores
                await pool.query(`
                    UPDATE Planosconsumidores 
                    SET Ativo = 0 
                    WHERE UsuarioId = ? AND Ativo = 1
                `, [usuarioId]);

                // Criar novo plano
                const planoId = await planosController.criarPlano(
                    parseInt(usuarioId), 
                    tipoPlano, 
                    parseInt(mesesDuracao)
                );

                // Pagamento já é tratado pelo sistema existente

                console.log('✅ Plano ativado com sucesso');
                res.redirect('/premium?sucesso=plano_ativado');
                
            } else {
                console.log('❌ Pagamento não aprovado:', status);
                res.redirect('/premium?erro=pagamento_rejeitado');
            }

        } catch (error) {
            console.error('❌ Erro no feedback do plano:', error);
            res.redirect('/premium?erro=processamento');
        }
    },

    // Verificar status do plano atual
    verificarStatusPlano: async (req, res) => {
        try {
            const usuarioId = req.session.usuario.id;
            
            if (!usuarioId || !req.session.usuario.isCliente) {
                return res.status(400).json({ 
                    success: false, 
                    error: 'Você precisa estar logado como cliente para verificar planos' 
                });
            }

            const planoAtivo = await planosController.verificarPlanoAtivo(usuarioId);
            
            res.json({
                success: true,
                plano: planoAtivo
            });

        } catch (error) {
            console.error('Erro ao verificar status do plano:', error);
            res.status(500).json({ 
                success: false,
                error: 'Erro ao verificar plano' 
            });
        }
    }

};

module.exports = PagamentoPlanoController;