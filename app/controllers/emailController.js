const conexao = require('../config/pool-conexoes');
const { gerarToken, verificarToken } = require('../utils/jwtUtil');
const { enviarEmail } = require('../utils/mailer');

// Envia e-mail com link de verificação
async function solicitarVerificacao(req, res) {
  const { email } = req.body;

  try {
    const [resultado] = await conexao.query('SELECT id FROM usuarios WHERE email = ?', [email]);

    if (resultado.length === 0) {
      return res.status(404).send('E-mail não encontrado.');
    }

    const token = gerarToken({ id: resultado[0].id, email });

    await enviarEmail(email, token);

    res.send('E-mail de verificação enviado com sucesso!');
  } catch (err) {
    console.error(err);
    res.status(500).send('Erro ao enviar e-mail de verificação.');
  }
}

// Valida o token e confirma o e-mail do usuário
async function verificarEmail(req, res) {
  const { token } = req.query;

  try {
    const dados = verificarToken(token);

    if (!dados) {
      return res.status(400).send('Token inválido ou expirado.');
    }

    await conexao.query('UPDATE usuarios SET verificado = 1 WHERE id = ?', [dados.id]);

    res.send('E-mail verificado com sucesso!');
  } catch (err) {
    console.error(err);
    res.status(500).send('Erro ao verificar e-mail.');
  }
}

module.exports = { solicitarVerificacao, verificarEmail };
