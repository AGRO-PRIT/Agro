const pool = require('../../config/pool-conexoes');
const path = require('path');
const fs = require('fs');
const multer = require('multer');


// Verificar plano ativo do consumidor
exports.verificarPlanoAtivo = async (usuarioId) => {
  try {
    const [plano] = await pool.query(`
      SELECT * FROM Planosconsumidores 
      WHERE UsuarioId = ? 
      AND Ativo = 1 
      AND DataExpiracao >= CURDATE()
      ORDER BY DataInicio DESC 
      LIMIT 1
    `, [usuarioId]);
    
    return plano[0] || null;
  } catch (error) {
    console.error("Erro ao verificar plano:", error);
    return null;
  }
};


exports.obterPlanoAtual = async (req) => {
    try {
        let planoAtual = null;

        // Verifique se o usuário está logado e é cliente
        if (req.session.usuario && req.session.usuario.isCliente && req.session.usuario.id) {
            const planoAtivo = await exports.verificarPlanoAtivo(req.session.usuario.id);

            if (planoAtivo) {
                planoAtual = planoAtivo.TipoPlano;
            }
        }

        return planoAtual;
    } catch (error) {
        console.error("Erro ao obter plano atual:", error);
        return null;
    }
};


// Criar novo plano
exports.criarPlano = async (usuarioId, tipoPlano, mesesDuracao) => {
  try {
    const dataInicio = new Date();
    const dataExpiracao = new Date();
    dataExpiracao.setMonth(dataExpiracao.getMonth() + mesesDuracao);
    
    const [result] = await pool.query(`
      INSERT INTO Planosconsumidores 
      (UsuarioId, TipoPlano, DataInicio, DataExpiracao, Ativo)
      VALUES (?, ?, ?, ?, 1)
    `, [usuarioId, tipoPlano, dataInicio.toISOString().split('T')[0], dataExpiracao.toISOString().split('T')[0]]);
    
    return result.insertId;
  } catch (error) {
    console.error("Erro ao criar plano:", error);
    throw error;
  }
};

// Funções relacionadas a destaque de produtos foram removidas
// pois não serão mais utilizadas no sistema

// Exibir planos para consumidores
exports.exibirPlanos = async (req, res) => {
    try {
        let planoAtual = null;
        
        // Verificar se é cliente logado
        if (req.session.usuario && req.session.usuario.isCliente) {
            const planoAtivo = await exports.verificarPlanoAtivo(req.session.usuario.id);
            if (planoAtivo) {
                planoAtual = planoAtivo.TipoPlano;
            }
        }
        
        res.render('pages/premium', {
            planoAtual: planoAtual,
            usuario: req.session.usuario || null
        });
    } catch (error) {
        console.error("Erro ao carregar planos:", error);
        res.render('pages/premium', {
            planoAtual: null,
            usuario: req.session.usuario || null
        });
    }
};

exports.exibirPaginaPremium = async (req, res) => {
    try {
        let planoAtual = null;
        
        // Só mostrar planos para clientes
        if (req.session.usuario && req.session.usuario.isCliente) {
            planoAtual = await exports.obterPlanoAtual(req);
        }

        res.render('pages/premium', {
            planoAtual: planoAtual,
            usuario: req.session.usuario || null,
            mostrarPlanos: req.session.usuario && req.session.usuario.isCliente
        });
    } catch (error) {
        console.error("Erro ao carregar página premium:", error);
        res.render('pages/premium', {
            planoAtual: null,
            usuario: req.session.usuario || null,
            mostrarPlanos: false
        });
    }
};
