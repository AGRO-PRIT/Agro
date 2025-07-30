const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

/**
 * Envia um e-mail com link de verificação ou redefinição de senha.
 * @param {string} destinatario - E-mail do usuário
 * @param {string} token - Token JWT para incluir no link
 */
async function enviarEmail(destinatario, token) {
  const link = `http://localhost:3000/verificar?token=${token}`; // ou /resetar-senha dependendo do contexto

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: destinatario,
      subject: 'Verificação de E-mail',
      html: `<p>Clique no link para verificar seu e-mail: <a href="${link}">${link}</a></p>`,
    });
  } catch (err) {
    console.error('Erro ao enviar e-mail:', err);
    throw new Error('Erro no envio de e-mail');
  }
}

module.exports = { enviarEmail };
