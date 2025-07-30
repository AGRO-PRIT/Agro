const express = require('express');
const router = express.Router();
const pool = require('../config/pool-conexoes');
const bcrypt = require('bcrypt');
const { gerarToken, verificarToken } = require('../utils/jwtUtil');
const { enviarEmail } = require('../utils/mailer');
const { solicitarVerificacao, verificarEmail } = require('../controllers/emailController');

// 🔐 Verificação de conta por e-mail
router.post('/solicitar', solicitarVerificacao);
router.get('/verificar', verificarEmail);

// 🔁 Recuperação de senha – formulário de solicitação
router.get('/esqueci-senha', (req, res) => {
  res.render('esqueci-senha', { erros: [], sucesso: null });
});

// 📧 Recuperação de senha – envio do e-mail com token
router.post('/esqueci-senha', async (req, res) => {
  const { email } = req.body;

  try {
    const [usuarios] = await pool.query('SELECT * FROM Usuarios WHERE Email = ?', [email]);

    if (usuarios.length === 0) {
      return res.render('esqueci-senha', {
        erros: [{ msg: 'E-mail não encontrado.' }],
        sucesso: null
      });
    }

    const token = gerarToken({ id: usuarios[0].id, email });

    await enviarEmail(email, token);

    res.render('esqueci-senha', {
      sucesso: 'Enviamos um link de recuperação para seu e-mail.',
      erros: []
    });

  } catch (err) {
    console.error('Erro ao enviar e-mail de recuperação:', err);
    res.render('esqueci-senha', {
      erros: [{ msg: 'Erro interno ao enviar e-mail. Tente novamente mais tarde.' }],
      sucesso: null
    });
  }
});

// 🛠 Página de redefinição de senha (acesso pelo link com token)
router.get('/resetar-senha', (req, res) => {
  const { token } = req.query;

  try {
    const dados = verificarToken(token);

    if (!dados) {
      return res.send('Link inválido ou expirado.');
    }

    res.render('resetar-senha', { token, erros: [] });
  } catch (err) {
    console.error('Erro ao verificar token de redefinição:', err);
    res.send('Erro ao validar o link de redefinição.');
  }
});

// 🔒 Atualizar senha no banco de dados
router.post('/resetar-senha', async (req, res) => {
  const { token, senha } = req.body;

  try {
    const dados = verificarToken(token);

    if (!dados) {
      return res.send('Link inválido ou expirado.');
    }

    if (senha.length < 6) {
      return res.render('resetar-senha', {
        token,
        erros: [{ msg: 'A senha deve ter pelo menos 6 caracteres.' }]
      });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    await pool.query('UPDATE Usuarios SET Senha = ? WHERE id = ?', [senhaHash, dados.id]);

    res.send('Senha atualizada com sucesso! Você já pode fazer login.');
  } catch (err) {
    console.error('Erro ao atualizar senha:', err);
    res.send('Erro interno ao atualizar senha. Tente novamente.');
  }
});

module.exports = router;
