const { MercadoPagoConfig, Preference } = require('mercadopago');
const CarrinhoModel = require('../models/model-carrinho');
const PedidoModel = require('../models/model-pedido');
const NotificacaoModel = require('../models/model-notificacao');
const { enviarEmail } = require('../utils/mailer');


const client = new MercadoPagoConfig({ 
    accessToken: process.env.ACCESS_TOKEN,
     locale: 'pt-BR',
});

const preferenceClient = new Preference(client);

const MercadoPagoController = {

   criarPreferencia: async (req, res) => {
    try {
        
        const { enderecoId } = req.body;
        const clienteId = req.session.usuario.clienteId;
        
        
        const itensCarrinho = await CarrinhoModel.buscarPorCliente(clienteId);
        
        const items = itensCarrinho.map(item => ({
            id: item.Produtosid.toString(),
            title: item.NomeProduto.substring(0, 255), // Limita caracteres
            quantity: Number(item.Quantidade),
            unit_price: Number(item.Valor),
            currency_id: 'BRL',
            // picture_url: item.ImgPath ? 
            //     `${process.env.BASE_URL}/imagens/produtos/${item.ImgPath}` : 
            //     `${process.env.BASE_URL}/imagens/placeholder.jpg`
            // picture_url: 'https://http2.mlstatic.com/D_NQ_NP_801789-MLB92710876363_092025-F.jpg',
        }));

        const backUrls = {
            success: `${process.env.BASE_URL}/feedback`,
            failure: `${process.env.BASE_URL}/feedback`, 
            pending: `${process.env.BASE_URL}/feedback`
        };

        const preferenceData = {
            items: items,
            back_urls: backUrls,
            auto_return: 'approved', 
            external_reference: enderecoId.toString(),
            
            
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
                cliente_id: clienteId.toString()
            }
        };

       
        
        const response = await preferenceClient.create({ body: preferenceData });
        
       
        
        res.json({
            success: true,
            id: response.id,
            init_point: response.init_point, 
        });

    } catch (error) {
        console.error('Erro ao criar preferência:', error);
        res.status(500).json({ 
            success: false,
            error: 'Erro ao processar pagamento' 
        });
    }
},

    
feedback: async (req, res) => {
    try {
        console.log('✅ Feedback recebido do MP:', req.query);
        
        const { payment_id, status, external_reference, collection_status } = req.query;
        const clienteId = req.session.usuario?.clienteId;

      
        if (!clienteId) {
            return res.redirect('/login');
        }

        console.log('📋 Dados do pagamento:', {
            payment_id,
            status, 
            external_reference,
            collection_status,
            clienteId
        });

        
        const itensCarrinho = await CarrinhoModel.buscarPorCliente(clienteId);
        
        if (!itensCarrinho || itensCarrinho.length === 0) {
            console.log('❌ Carrinho vazio');
            return res.redirect('/carrinho');
        }

      
        const total = itensCarrinho.reduce((sum, item) => 
            sum + (Number(item.Valor) * item.Quantidade), 0);

       
        const pedidoId = await PedidoModel.create({
            cliente_id: clienteId,
            logradouroid: external_reference, 
            valor_total: total,
            status_id: status === 'approved' ? 6 : 1 
        });

        console.log('📦 Pedido criado:', pedidoId);

        
        for (const item of itensCarrinho) {
            await PedidoModel.createItem({
                pedido_id: pedidoId,
                produto_id: item.Produtosid,
                vendedor_id: item.VendedorId || 1, 
                quantidade: item.Quantidade,
                valor_unitario: item.Valor,
                valor_total: item.Valor * item.Quantidade
            });
        }

        // Criar notificações
        const statusId = status === 'approved' ? 6 : 1;
        
        // Notificação para o consumidor
        await NotificacaoModel.criarNotificacaoConsumidor(
            req.session.usuario.id,
            pedidoId,
            statusId,
            'produtos'
        );
        
        // Notificações para os vendedores
        const vendedoresUnicos = [...new Set(itensCarrinho.map(item => item.VendedorId))];
        for (const vendedorId of vendedoresUnicos) {
            if (vendedorId) {
                // Buscar usuário do vendedor
                const pool = require('../../config/pool-conexoes');
                const [vendedor] = await pool.query(
                    'SELECT UsuarioId FROM Vendedores WHERE id = ?',
                    [vendedorId]
                );
                
                if (vendedor.length > 0) {
                    await NotificacaoModel.criarNotificacaoVendedor(
                        vendedor[0].UsuarioId,
                        pedidoId,
                        statusId,
                        req.session.usuario.NomeCompleto
                    );
                }
            }
        }

        
        if (status === 'approved') {
            const linhasAfetadas = await CarrinhoModel.limparCarrinho(clienteId);
            console.log(`🛒 Carrinho limpo para cliente ${clienteId}. Linhas removidas: ${linhasAfetadas}`);
            
            // Verificar se o carrinho foi realmente limpo
            const carrinhoVazio = await CarrinhoModel.verificarCarrinhoVazio(clienteId);
            console.log(`🔍 Verificação: Carrinho vazio = ${carrinhoVazio}`);
            
            res.redirect('/pedidos?sucesso=1');
            
        } else {
            console.log(`⚠️ Pagamento não aprovado. Status: ${status}`);
            res.redirect('/carrinho?erro=pagamento');
        }

    } catch (error) {
        console.error(' Erro no feedback:', error);
        res.redirect('/');
    }
}

};

module.exports = MercadoPagoController;