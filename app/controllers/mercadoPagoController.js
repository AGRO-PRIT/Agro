const { MercadoPagoConfig, Preference } = require('mercadopago');
const CarrinhoModel = require('../models/model-carrinho');
const PedidoModel = require('../models/model-pedido');
const TransacaoModel = require('../models/model-transacao');
const { enviarEmail } = require('../utils/mailer');


const client = new MercadoPagoConfig({ 
    accessToken: process.env.ACCESS_TOKEN,
    options: { integratorId: 'dev_24c65fb163bf11ea96500242ac130004' }
});

const preferenceClient = new Preference(client);

const MercadoPagoController = {
    // Criar preferência de pagamento
    // criarPreferencia: async (req, res) => {
    //     try {
    //         console.log('🔑 ACCESS_TOKEN:', process.env.ACCESS_TOKEN);
    //     console.log('🌐 BASE_URL:', process.env.BASE_URL);
    //         const { enderecoId } = req.body;
    //         const clienteId = req.session.usuario.clienteId;
            
    //          console.log('📦 Carrinho para cliente:', clienteId);

    //         const itensCarrinho = await CarrinhoModel.buscarPorCliente(clienteId);
            
    //         const items = itensCarrinho.map(item => ({
    //             id: item.Produtosid.toString(),
    //             title: item.NomeProduto,
    //             quantity: Number(item.Quantidade),
    //             unit_price: Number(item.Valor),
    //             currency_id: 'BRL',
    //             picture_url: item.ImgPath ? 
    //                 `${process.env.BASE_URL}/imagens/produtos/${item.ImgPath}` : undefined
    //         }));

    //         const total = itensCarrinho.reduce((sum, item) => 
    //             sum + (Number(item.Valor) * item.Quantidade), 0);

    //         // Criar preferência
    //         const preferenceData = {
    //             items: items,
    //             back_urls: {
    //                 success: `${process.env.BASE_URL}/checkout/success`,
    //                 failure: `${process.env.BASE_URL}/checkout/failure`,
    //                 pending: `${process.env.BASE_URL}/checkout/pending`
    //             },
    //             auto_return: 'approved',
    //             external_reference: enderecoId
    //         };

    //         const response = await preferenceClient.create({ body: preferenceData });
            
    //         res.json({
    //             success: true,
    //             id: response.id,
    //             init_point: response.init_point
    //         });

    //     } catch (error) {
    //         console.error('Erro ao criar preferência:', error);
    //         res.status(500).json({ 
    //             success: false,
    //             error: 'Erro ao processar pagamento' 
    //         });
    //     }
    // },

   criarPreferencia: async (req, res) => {
    try {
        console.log('🔑 ACCESS_TOKEN:', process.env.ACCESS_TOKEN);
        console.log('🌐 BASE_URL:', process.env.BASE_URL);
        
        const { enderecoId } = req.body;
        const clienteId = req.session.usuario.clienteId;
        
        console.log('📦 Carrinho para cliente:', clienteId);
        
        const itensCarrinho = await CarrinhoModel.buscarPorCliente(clienteId);
        
        const items = itensCarrinho.map(item => ({
            id: item.Produtosid.toString(),
            title: item.NomeProduto.substring(0, 255), // Limita caracteres
            quantity: Number(item.Quantidade),
            unit_price: Number(item.Valor),
            currency_id: 'BRL',
            picture_url: item.ImgPath ? 
                `${process.env.BASE_URL}/imagens/produtos/${item.ImgPath}` : 
                `${process.env.BASE_URL}/imagens/placeholder.jpg`
        }));

        const backUrls = {
            success: `${process.env.BASE_URL}/checkout/success`,
            failure: `${process.env.BASE_URL}/checkout/failure`, 
            pending: `${process.env.BASE_URL}/checkout/pending`
        };

        const preferenceData = {
            items: items,
            back_urls: backUrls,
            auto_return: 'approved', // ✅ Volta automaticamente se aprovado
            external_reference: enderecoId.toString(),
            
            // ✅ Configurações otimizadas para Checkout Pro
            payment_methods: {
                excluded_payment_types: [
                    { id: 'ticket' }, // Exclui boleto se não quiser
                    { id: 'atm' }     // Exclui caixa eletrônico
                ],
                installments: 12,     // Parcelamento máximo
                default_installments: 1
            },

            
            // ✅ Configurações de entrega
            shipments: {
                mode: 'not_specified'
            },
            
            // ✅ Metadados para analytics
            metadata: {
                platform: 'AgroBox',
                cliente_id: clienteId.toString()
            }
        };

        console.log('📤 Enviando para MP:', preferenceData);
        
        const response = await preferenceClient.create({ body: preferenceData });
        
        console.log('✅ Resposta do MP:', response);
        
        res.json({
            success: true,
            id: response.id,
            init_point: response.init_point  // ✅ Checkout Pro produção
        });

    } catch (error) {
        console.error('Erro ao criar preferência:', error);
        res.status(500).json({ 
            success: false,
            error: 'Erro ao processar pagamento' 
        });
    }
},

    // Sucesso - quando o usuário volta do MP
    success: async (req, res) => {
        try {
            const { payment_id, status, external_reference } = req.query;
            const clienteId = req.session.usuario.clienteId;
            
            // 1. Buscar itens do carrinho
            const itensCarrinho = await CarrinhoModel.buscarPorCliente(clienteId);
            
            if (!itensCarrinho || itensCarrinho.length === 0) {
                return res.redirect('/carrinho');
            }

            // 2. Calcular totais
            const total = itensCarrinho.reduce((sum, item) => 
                sum + (Number(item.Valor) * item.Quantidade), 0);
            
            const comissaoPlataforma = total * 0.10;

            // 3. Criar PEDIDO
            const pedidoId = await PedidoModel.create({
                cliente_id: clienteId,
                endereco_id: external_reference,
                valor_total: total,
                status_id: 6 // "Pagamento Confirmado"
            });

            // 4. Criar ITENS do pedido
            for (const item of itensCarrinho) {
                await PedidoModel.createItem({
                    pedido_id: pedidoId,
                    produto_id: item.Produtosid,
                    vendedor_id: item.VendedorId,
                    quantidade: item.Quantidade,
                    valor_unitario: item.Valor,
                    valor_total: item.Valor * item.Quantidade
                });
            }

            // 5. Criar TRANSAÇÃO
            await TransacaoModel.create({
                pedido_id: pedidoId,
                carrinho_id: itensCarrinho[0].id,
                status_id: 6, // "Pagamento Confirmado"
                valor_total: total,
                mp_payment_id: payment_id,
                mp_status: status,
                comissao_plataforma: comissaoPlataforma
            });

            // 6. Limpar carrinho
            await CarrinhoModel.limparCarrinho(clienteId);

            // 7. Enviar email
            await enviarEmail({
                to: req.session.usuario.email,
                subject: '✅ Pedido Confirmado - AgroBox',
                html: `
                    <h2>Pedido Confirmado!</h2>
                    <p>Seu pedido #${pedidoId} foi confirmado com sucesso.</p>
                    <p><strong>Valor total:</strong> R$ ${total.toFixed(2)}</p>
                    <p>Obrigado por comprar na AgroBox!</p>
                `
            });

            res.redirect('/pedido-sucesso?pedido=' + pedidoId);

        } catch (error) {
            console.error('Erro no success:', error);
            res.redirect('/checkout/failure');
        }
    },

    failure: (req, res) => {
        res.render('pages/checkout/failure', { 
            usuario: req.session.usuario 
        });
    },

    pending: (req, res) => {
        res.render('pages/checkout/pending', { 
            usuario: req.session.usuario 
        });
    }
};

module.exports = MercadoPagoController;