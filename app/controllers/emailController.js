// const pool = require('../../config/pool-conexoes');
// const { gerarToken, verificarToken } = require('../utils/jwtUtil');
// const { enviarEmail } = require('../utils/mailer');

// // Envia e-mail com link de verificação
// async function solicitarVerificacao(req, res) {
//   const { email } = req.body;

//   try {
//     const [resultado] = await conexao.query('SELECT id FROM usuarios WHERE email = ?', [email]);

//     if (resultado.length === 0) {
//       return res.status(404).send('E-mail não encontrado.');
//     }

//     const token = gerarToken({ id: resultado[0].id, email });

//     await enviarEmail(email, token);

//     res.send('E-mail de verificação enviado com sucesso!');
//   } catch (err) {
//     console.error(err);
//     res.status(500).send('Erro ao enviar e-mail de verificação.');
//   }
// }

// // Valida o token e confirma o e-mail do usuário
// // async function verificarEmail(req, res) {
// //   const { token } = req.query;

// //   try {
// //     const dados = verificarToken(token);

// //     if (!dados) {
// //       return res.status(400).send('Token inválido ou expirado.');
// //     }

// //     await conexao.query('UPDATE usuarios SET verificado = 1 WHERE id = ?', [dados.id]);

// //     res.send('E-mail verificado com sucesso!');
// //   } catch (err) {
// //     console.error(err);
// //     res.status(500).send('Erro ao verificar e-mail.');
// //   }
// // }


// const verificarEmail = async (req, res) => {
//   const { token } = req.query;

//   if (!token) {
//     return res.status(400).render('pages/erro', {
//       mensagem: 'Token não fornecido'
//     });
//   }

//   try {
//     // 1. Verificar token
//     const { email } = verificarToken(token);
    
//     if (!email) {
//       return res.status(400).render('pages/erro', {
//         mensagem: 'Token inválido ou expirado'
//       });
//     }

//     // 2. Atualizar no banco
//     const [result] = await pool.query(
//       `UPDATE Usuarios 
//        SET EmailVerificado = TRUE 
//        WHERE Email = ?`,
//       [email]
//     );

//     // 3. Verificar se atualizou
//     if (result.affectedRows === 0) {
//       return res.status(404).render('pages/erro', {
//         mensagem: 'E-mail não encontrado no sistema'
//       });
//     }

//     // 4. Redirecionar com sucesso
//     res.redirect('/login?verificado=1');

//   } catch (error) {
//     console.error('Erro na verificação:', error);
//     res.status(500).render('pages/erro', {
//       mensagem: 'Erro interno durante a verificação'
//     });
//   }
// };

// module.exports = { solicitarVerificacao, verificarEmail };


const pool = require('../../config/pool-conexoes');
const { gerarToken, verificarToken } = require('../utils/jwtUtil');
const { enviarEmail } = require('../utils/mailer');

// Envia e-mail com link de verificação
async function solicitarVerificacao(req, res) {
  const { email } = req.body;

  try {
    // 1. Verifica se o e-mail existe
    const [usuario] = await pool.query(
      'SELECT id, EmailVerificado FROM Usuarios WHERE Email = ?', 
      [email]
    );

    if (!usuario.length) {
      return res.status(404).json({ 
        success: false,
        message: 'E-mail não cadastrado no sistema'
      });
    }

    // 2. Verifica se já está verificado
    if (usuario[0].EmailVerificado) {
      return res.status(400).json({
        success: false,
        message: 'Este e-mail já foi verificado anteriormente'
      });
    }

    // 3. Gera e envia token
    const token = gerarToken({ 
      id: usuario[0].id, 
      email,
      purpose: 'email_verification' // Adiciona propósito específico
    });

    const linkVerificacao = `${process.env.BASE_URL}/email/verificar?token=${token}`;
    
    await enviarEmail({
      to: email,
      subject: 'Verifique seu e-mail',
      html: `Clique <a href="${linkVerificacao}">aqui</a> para verificar seu e-mail`
    });

    res.json({ 
      success: true,
      message: 'E-mail de verificação enviado com sucesso' 
    });

  } catch (err) {
    console.error('Erro ao solicitar verificação:', err);
    res.status(500).json({
      success: false,
      message: 'Erro interno ao processar solicitação'
    });
  }
}

// Valida o token e confirma o e-mail
const verificarEmail = async (req, res) => {
  const { token } = req.query;

  if (!token) {
    return res.status(400).render('pages/erro', {
      titulo: 'Token inválido',
      mensagem: 'O link de verificação está incompleto'
    });
  }

  try {
    // 1. Verifica token com propósito específico
    const decoded = verificarToken(token);
    
    if (!decoded || decoded.purpose !== 'email_verification') {
      return res.render('pages/erro', {
        titulo: 'Link expirado',
        mensagem: 'Este link de verificação é inválido ou expirou'
      });
    }

    // 2. Verifica se o e-mail já foi confirmado
    const [usuario] = await pool.query(
      'SELECT EmailVerificado FROM Usuarios WHERE Email = ?',
      [decoded.email]
    );

    if (usuario[0].EmailVerificado) {
      return res.render('pages/erro', {
        titulo: 'E-mail já verificado',
        mensagem: 'Este e-mail já foi confirmado anteriormente'
      });
    }

    // 3. Atualiza no banco
    const [result] = await pool.query(
      `UPDATE Usuarios 
       SET EmailVerificado = TRUE 
       WHERE Email = ? AND EmailVerificado = FALSE`,
      [decoded.email]
    );

    if (result.affectedRows === 0) {
      throw new Error('Falha ao atualizar verificação');
    }

    // 4. Redireciona com mensagem de sucesso
    res.redirect('/login?verificado=1&email=' + encodeURIComponent(decoded.email));

  } catch (error) {
    console.error('Erro na verificação:', error);
    res.render('pages/erro', {
      titulo: 'Erro na verificação',
      mensagem: 'Ocorreu um erro ao tentar verificar seu e-mail. Por favor, solicite um novo link.'
    });
  }
};

module.exports = { solicitarVerificacao, verificarEmail };