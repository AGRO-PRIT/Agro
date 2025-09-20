const pool = require('../../config/pool-conexoes');
const path = require('path');
const fs = require('fs');
const multer = require('multer');


// Verificar plano ativo do vendedor
exports.verificarPlanoAtivo = async (vendedorId) => {
  try {
    const [plano] = await pool.query(`
      SELECT * FROM PlanosVendedores 
      WHERE VendedorId = ? 
      AND Ativo = 1 
      AND DataExpiracao >= CURDATE()
      ORDER BY DataInicio DESC 
      LIMIT 1
    `, [vendedorId]);
    
    return plano[0] || null;
  } catch (error) {
    console.error("Erro ao verificar plano:", error);
    return null;
  }
};


exports.obterPlanoAtual = async (req) => {
    try {
        let planoAtual = 'basico';
        
        // Verifique se o usuário está logado e é vendedor
        if (req.session.usuario && req.session.usuario.isVendedor && req.session.usuario.vendedorId) {
            const planoAtivo = await exports.verificarPlanoAtivo(req.session.usuario.vendedorId);
            
            if (planoAtivo) {
                // Mapear os tipos do banco para os IDs da página
                const mapeamentoPlanos = {
                    'basico': 'basico',
                    'premium': 'premium',
                    'enterprise': 'premium'
                };
                planoAtual = mapeamentoPlanos[planoAtivo.TipoPlano] || 'basico';
            }
        }
        
        return planoAtual;
    } catch (error) {
        console.error("Erro ao obter plano atual:", error);
        return 'basico';
    }
};


// Criar novo plano
exports.criarPlano = async (vendedorId, tipoPlano, mesesDuracao) => {
  try {
    const dataInicio = new Date();
    const dataExpiracao = new Date();
    dataExpiracao.setMonth(dataExpiracao.getMonth() + mesesDuracao);
    
    const [result] = await pool.query(`
      INSERT INTO PlanosVendedores 
      (VendedorId, TipoPlano, DataInicio, DataExpiracao, Ativo)
      VALUES (?, ?, ?, ?, 1)
    `, [vendedorId, tipoPlano, dataInicio.toISOString().split('T')[0], dataExpiracao.toISOString().split('T')[0]]);
    
    // Atualizar destaques baseados no plano
    await this.atualizarDestaquesPorPlano(vendedorId);
    
    return result.insertId;
  } catch (error) {
    console.error("Erro ao criar plano:", error);
    throw error;
  }
};

// Adicionar destaque individual a produto
exports.adicionarDestaqueIndividual = async (produtoId, vendedorId, diasDuracao, valorPago) => {
  try {
    const dataInicio = new Date();
    const dataExpiracao = new Date();
    dataExpiracao.setDate(dataExpiracao.getDate() + diasDuracao);
    
    const [result] = await pool.query(`
      INSERT INTO ProdutosDestaque 
      (ProdutoId, VendedorId, DataInicio, DataExpiracao, ValorPago, Ativo)
      VALUES (?, ?, ?, ?, ?, 1)
    `, [produtoId, vendedorId, dataInicio.toISOString().split('T')[0], dataExpiracao.toISOString().split('T')[0], valorPago]);
    
    // Atualizar status do produto
    await pool.query(`
      UPDATE Produtos 
      SET DestaqueManual = 1 
      WHERE id = ? 
      AND VendedorId = ?
    `, [produtoId, vendedorId]);
    
    return result.insertId;
  } catch (error) {
    console.error("Erro ao adicionar destaque individual:", error);
    throw error;
  }
};

// Verificar se vendedor pode adicionar mais destaques
exports.podeAdicionarDestaque = async (vendedorId, produtoId = null) => {
  try {
    const plano = await this.verificarPlanoAtivo(vendedorId);
    
    if (!plano) {
      // Vendedor sem plano - pode comprar destaque individual
      return { pode: true, tipo: 'individual', limite: null };
    }
    
    // Contar produtos em destaque do vendedor
    const [destaques] = await pool.query(`
      SELECT COUNT(*) as total 
      FROM Produtos 
      WHERE VendedorId = ? 
      AND (DestaqueManual = 1 OR DestaquePlano = 1)
      AND Ativo = 1
    `, [vendedorId]);
    
    const totalDestaques = destaques[0].total;
    
    if (plano.TipoPlano === 'premium' && totalDestaques >= 15) {
      return { pode: false, tipo: 'plano', limite: 15, atual: totalDestaques };
    }
    
    if (plano.TipoPlano === 'enterprise') {
      return { pode: true, tipo: 'enterprise', limite: null };
    }
    
    return { pode: true, tipo: plano.TipoPlano, limite: plano.TipoPlano === 'premium' ? 15 : null };
  } catch (error) {
    console.error("Erro ao verificar destaque:", error);
    return { pode: false, tipo: 'erro', limite: null };
  }
};

// Atualizar destaques baseados no plano
exports.atualizarDestaquesPorPlano = async (vendedorId) => {
  try {
    const plano = await this.verificarPlanoAtivo(vendedorId);
    
    // Primeiro resetar todos os destaques de plano
    await pool.query(`
      UPDATE Produtos 
      SET DestaquePlano = 0 
      WHERE VendedorId = ? 
      AND Ativo = 1
    `, [vendedorId]);
    
    if (plano && plano.TipoPlano !== 'basico') {
      const limite = plano.TipoPlano === 'premium' ? 15 : 1000; // 1000 = praticamente ilimitado
      
      // Adicionar destaques para os produtos mais relevantes
      await pool.query(`
        UPDATE Produtos 
        SET DestaquePlano = 1 
        WHERE VendedorId = ? 
        AND Ativo = 1 
        ORDER BY Valor DESC, DataCadastro DESC 
        LIMIT ?
      `, [vendedorId, limite]);
    }
  } catch (error) {
    console.error("Erro ao atualizar destaques por plano:", error);
  }
};

// Remover destaque manual expirado
exports.verificarDestaquesExpirados = async () => {
  try {
    const [expirados] = await pool.query(`
      SELECT pd.* 
      FROM ProdutosDestaque pd
      WHERE pd.DataExpiracao < CURDATE() 
      AND pd.Ativo = 1
    `);
    
    for (const destaque of expirados) {
      await pool.query(`
        UPDATE Produtos 
        SET DestaqueManual = 0 
        WHERE id = ? 
        AND VendedorId = ?
      `, [destaque.ProdutoId, destaque.VendedorId]);
      
      await pool.query(`
        UPDATE ProdutosDestaque 
        SET Ativo = 0 
        WHERE id = ?
      `, [destaque.id]);
    }
    
    return expirados.length;
  } catch (error) {
    console.error("Erro ao verificar destaques expirados:", error);
    return 0;
  }
};

// No seu controlador (ex: planosController.js)
exports.exibirPlanos = async (req, res) => {
    try {
        const vendedorId = req.session.usuario.vendedorId;
        const planoAtivo = await exports.verificarPlanoAtivo(vendedorId);
        
        let planoAtual = 'basico';
        if (planoAtivo) {
            // Mapear os tipos do banco para os IDs da página
            const mapeamentoPlanos = {
                'basico': 'basico',
                'premium': 'premium',
                'enterprise': 'premium' // ou ajuste conforme necessário
            };
            planoAtual = mapeamentoPlanos[planoAtivo.TipoPlano] || 'basico';
        }
        
        res.render('sua_pagina_de_planos', {
            planoAtual: planoAtual,
            // outros dados...
        });
    } catch (error) {
        console.error("Erro ao carregar planos:", error);
        res.render('sua_pagina_de_planos', {
            planoAtual: 'basico',
            // outros dados com erro...
        });
    }
};

exports.exibirPaginaPremium = async (req, res) => {
    try {
        const planoAtual = await exports.obterPlanoAtual(req);
        
        res.render('pages/premium', {
            planoAtual: planoAtual,
            usuario: req.session.usuario || null
        });
    } catch (error) {
        console.error("Erro ao carregar página premium:", error);
        res.render('pages/premium', {
            planoAtual: 'basico',
            usuario: req.session.usuario || null
        });
    }
};

exports.exibirPaginaPremium = async (req, res) => {
    try {
        const planoAtual = await exports.obterPlanoAtual(req);
        
        res.render('pages/premium', {
            planoAtual: planoAtual,
            usuario: req.session.usuario || null
        });
    } catch (error) {
        console.error("Erro ao carregar página premium:", error);
        res.render('pages/premium', {
            planoAtual: 'basico',
            usuario: req.session.usuario || null
        });
    }
};