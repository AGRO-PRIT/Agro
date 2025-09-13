
const pool = require('../../config/pool-conexoes');
const { gerarToken, verificarToken } = require('../utils/jwtUtil');
const { enviarEmail } = require('../utils/mailer');


async function solicitarVerificacao(req, res) {
  const { email } = req.body;

  try {
   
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

  
    if (usuario[0].EmailVerificado) {
      return res.status(400).json({
        success: false,
        message: 'Este e-mail já foi verificado anteriormente'
      });
    }

   
    const token = gerarToken({ 
      id: usuario[0].id, 
      email,
      purpose: 'email_verification' 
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


const verificarEmail = async (req, res) => {
  const { token } = req.query;

  if (!token) {
    return res.status(400).render('pages/erro', {
      titulo: 'Token inválido',
      mensagem: 'O link de verificação está incompleto'
    });
  }

  try {
   
    const decoded = verificarToken(token);
    
    if (!decoded || decoded.purpose !== 'email_verification') {
      return res.render('pages/erro', {
        titulo: 'Link expirado',
        mensagem: 'Este link de verificação é inválido ou expirou'
      });
    }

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

    
//     const [result] = await pool.query(
//       `UPDATE Usuarios 
//        SET EmailVerificado = TRUE 
//        WHERE Email = ? AND EmailVerificado = FALSE`,
//       [decoded.email]
//     );

//     if (result.affectedRows === 0) {
//       throw new Error('Falha ao atualizar verificação');
//     }

  
//     res.redirect('/login?verificado=1&email=' + encodeURIComponent(decoded.email));

//   } catch (error) {
//     console.error('Erro na verificação:', error);
//     res.render('pages/erro', {
//       titulo: 'Erro na verificação',
//       mensagem: 'Ocorreu um erro ao tentar verificar seu e-mail. Por favor, solicite um novo link.'
//     });
//   }
// };

    // Atualiza para verificado
    const [result] = await pool.query(
      `UPDATE Usuarios 
       SET EmailVerificado = TRUE 
       WHERE Email = ? AND EmailVerificado = FALSE`,
      [decoded.email]
    );

    if (result.affectedRows === 0) {
      throw new Error('Falha ao atualizar verificação');
    }

    // 🔥 **DETERMINAR SE É VENDEDOR OU CLIENTE**
    const [vendedor] = await pool.query(
      'SELECT id FROM Vendedores WHERE UsuarioId = ?',
      [decoded.id]
    );

    const [cliente] = await pool.query(
      'SELECT id FROM Cliente WHERE UsuarioId = ?',
      [decoded.id]
    );

    let redirectUrl = '/login';
    let mensagemSucesso = 'E-mail verificado com sucesso! Faça login para continuar.';

    if (vendedor.length > 0) {
      redirectUrl = '/loginV?verificado=1&email=' + encodeURIComponent(decoded.email);
      mensagemSucesso = 'E-mail verificado com sucesso! Faça login como vendedor para continuar.';
    } else if (cliente.length > 0) {
      redirectUrl = '/login?verificado=1&email=' + encodeURIComponent(decoded.email);
      mensagemSucesso = 'E-mail verificado com sucesso! Faça login para continuar.';
    }

    // Redireciona com mensagem de sucesso
    req.flash('sucesso', mensagemSucesso);
    res.redirect(redirectUrl);

  } catch (error) {
    console.error('Erro na verificação:', error);
    res.render('pages/erro', {
      titulo: 'Erro na verificação',
      mensagem: 'Ocorreu um erro ao tentar verificar seu e-mail. Por favor, solicite um novo link.'
    });
  }
};

module.exports = { solicitarVerificacao, verificarEmail };