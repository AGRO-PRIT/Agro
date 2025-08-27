const express = require('express');
const router = express.Router();
const pool = require('../../config/pool-conexoes');
const bcrypt = require('bcrypt');
const { gerarToken, verificarToken } = require('../utils/jwtUtil');
const { enviarEmail } = require('../utils/mailer');
const { solicitarVerificacao, verificarEmail } = require('../controllers/emailController');

//  Verificação de conta por e-mail
router.post('/solicitar', solicitarVerificacao);
router.get('/verificar', verificarEmail);

router.post('/reenviar-verificacao', async (req, res) => {
    const { email } = req.body;
    
    try {
        const [usuarios] = await pool.query(
            'SELECT id, EmailVerificado FROM Usuarios WHERE Email = ?', 
            [email]
        );

        if (usuarios.length === 0) {
            return res.render('pages/email-nao-verificado', {
                email: email,
                erros: [{ msg: 'E-mail não encontrado.' }],
                sucesso: null
            });
        }

        const usuario = usuarios[0];

        // Se já está verificado, redireciona para a tela apropriada
        if (usuario.EmailVerificado === 1) {
            // Verificar se é vendedor ou cliente
            const [vendedorCheck] = await pool.query(
                'SELECT id FROM Vendedores WHERE UsuarioID = ?',
                [usuario.id]
            );

            const [clienteCheck] = await pool.query(
                'SELECT id FROM Clientes WHERE UsuarioID = ?',
                [usuario.id]
            );

            let redirectUrl = '/login';
            
            if (vendedorCheck.length > 0) {
                redirectUrl = '/loginV';
            } else if (clienteCheck.length > 0) {
                redirectUrl = '/login';
            }

            return res.redirect(`${redirectUrl}?verificado=1`);
        }

        // Gerar novo token e enviar e-mail
        const token = gerarToken({ 
            id: usuario.id, 
            email: email,
            purpose: 'email_verification' 
        });

        await enviarEmail({
            to: email,
            token: token,
            tipo: 'verificacao'
        });

        res.render('pages/email-nao-verificado', {
            email: email,
            erros: [],
            sucesso: 'E-mail de verificação reenviado! Verifique sua caixa de entrada.'
        });

    } catch (err) {
        console.error('Erro ao reenviar verificação:', err);
        res.render('pages/email-nao-verificado', {
            email: email,
            erros: [{ msg: 'Erro ao reenviar e-mail. Tente novamente.' }],
            sucesso: null
        });
    }
});

//  Recuperação de senha – formulário de solicitação
router.get('/esqueci-senha', (req, res) => {
  res.render('pages/esqueci-senha', { 
    erros: [], 
    sucesso: null 
  });
});

//  Recuperação de senha – envio do e-mail com token
router.post('/esqueci-senha', async (req, res) => {
  const { email } = req.body;

  try {
    const [usuarios] = await pool.query(
      'SELECT id, NomeCompleto, Email FROM Usuarios WHERE Email = ?', 
      [email]
    );

    if (usuarios.length === 0) {
      return res.render('pages/esqueci-senha', {
        erros: [{ msg: 'E-mail não encontrado.' }],
        sucesso: null
      });
    }

    // Verifique se o e-mail foi recuperado corretamente
    console.log('E-mail do usuário:', usuarios[0].Email);

    const token = gerarToken({ 
      id: usuarios[0].id, 
      email: usuarios[0].Email, // Use o email do banco
      purpose: 'password_reset'
    });

    // Chame enviarEmail corretamente
    await enviarEmail({
      to: usuarios[0].Email,
      token,
      tipo: 'redefinicao'
    });

    res.render('pages/esqueci-senha', {
      sucesso: 'Enviamos um link de recuperação para seu e-mail. Verifique sua caixa de entrada.',
      erros: []
    });

  } catch (err) {
    console.error('Erro ao enviar e-mail de recuperação:', err);
    res.render('pages/esqueci-senha', {
      erros: [{ msg: 'Erro interno ao enviar e-mail. Tente novamente mais tarde.' }],
      sucesso: null
    });
  }
});

// Rota para exibir formulário de redefinição (GET)
router.get('/redefinir-senha', (req, res) => {
  const { token } = req.query;
  
  try {
    const decoded = verificarToken(token);
    
    if (!decoded || decoded.purpose !== 'password_reset') {
      return res.render('pages/erro', {
        titulo: 'Link inválido',
        mensagem: 'Este link de redefinição é inválido ou expirou.'
      });
    }

    res.render('pages/nova-senha', {
      token,
      erros: []
    });

  } catch (error) {
    res.render('pages/erro', {
      titulo: 'Erro no sistema',
      mensagem: 'Ocorreu um erro ao processar sua solicitação.'
    });
  }
});

//  Rota para processar a nova senha (POST)
router.post('/redefinir-senha', async (req, res) => {
  const { token, senha, confirmarSenha } = req.body;

  try {
    //  Validação do token
    const decoded = verificarToken(token);
    if (!decoded || decoded.purpose !== 'password_reset') {
      return res.render('pages/nova-senha', {
        token,
        erros: ['Link inválido ou expirado. Solicite um novo link.']
      });
    }

    // Validação das senhas
    const erros = [];
    if (senha !== confirmarSenha) erros.push('As senhas não coincidem');
    if (senha.length < 6) erros.push('A senha deve ter pelo menos 6 caracteres');
    
    if (erros.length > 0) {
      return res.render('pages/nova-senha', { token, erros });
    }

    //  Atualização no banco
    const senhaHash = await bcrypt.hash(senha, 10);
    const [result] = await pool.query(
      'UPDATE Usuarios SET Senha = ? WHERE Email = ?',
      [senhaHash, decoded.email]
    );

    if (result.affectedRows === 0) {
      throw new Error('Nenhum registro atualizado');
    }

    //  Redirecionamento com feedback

    // Verificar se o usuário é vendedor ou cliente
        const [vendedorCheck] = await pool.query(
            'SELECT id FROM Vendedores WHERE UsuarioID = ?',
            [decoded.id]
        );

        const [clienteCheck] = await pool.query(
            'SELECT id FROM Clientes WHERE UsuarioID = ?',
            [decoded.id]
        );

        let redirectUrl = '/login';
        
        if (vendedorCheck.length > 0) {
            redirectUrl = '/loginV';
        } else if (clienteCheck.length > 0) {
            redirectUrl = '/login';
        }

        // Redirecionar com parâmetro de sucesso
        res.redirect(`${redirectUrl}?senha_alterada=1`);


  } catch (error) {
    console.error('Erro na redefinição:', error);
    res.render('pages/nova-senha', {
      token,
      erros: ['Erro durante a redefinição. Tente novamente.']
    });
  }
});

module.exports = router;