// const nodemailer = require('nodemailer');

// const transporter = nodemailer.createTransport({
//   service: 'gmail',
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_APP_PASSWORD,
//   },
// });

// /**
//  * Envia um e-mail com link de verificação ou redefinição de senha.
//  * @param {string} destinatario - E-mail do usuário
//  * @param {string} token - Token JWT para incluir no link
//  */
// async function enviarEmail(destinatario, token) {
//   const link = `http://localhost:3000/verificar?token=${token}`; // ou /resetar-senha dependendo do contexto

//   try {
//     await transporter.sendMail({
//       from: process.env.EMAIL_USER,
//       to: destinatario,
//       subject: 'Verificação de E-mail',
//       html: `<p>Clique no link para verificar seu e-mail: <a href="${link}">${link}</a></p>`,
//     });
//   } catch (err) {
//     console.error('Erro ao enviar e-mail:', err);
//     throw new Error('Erro no envio de e-mail');
//   }
// }

// module.exports = { enviarEmail };

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  }
});

/**
 * Envia e-mail de verificação/redefinição (formato simples)
 * @param {string} destinatario - E-mail do usuário
 * @param {string} token - Token JWT
 * @param {string} tipo - 'verificacao' ou 'redefinicao'
 */
async function enviarEmail({ to, token, tipo = 'verificacao' }) {
  // Verificação mais robusta do destinatário
  if (!to || typeof to !== 'string' || !to.includes('@')) {
    console.error('Destinatário inválido:', to);
    throw new Error('Destinatário não especificado ou formato inválido');
  }
  // Define os templates básicos
  const templates = {
    verificacao: {
      subject: 'Verificação de E-mail',
      html: `
        <h2>Verificação de E-mail</h2>
        <p>Clique no link para verificar seu e-mail:</p>
        <a href="${process.env.BASE_URL}/verificar?token=${token}">
          Verificar E-mail
        </a>
        <p>Se você não solicitou isso, ignore este e-mail.</p>
      `
    },
    redefinicao: {
      subject: 'Redefinição de Senha',
      html: `
        <h2>Redefinição de Senha</h2>
        <p>Clique no link para criar uma nova senha:</p>
        <a href="${process.env.BASE_URL}/redefinir-senha?token=${token}">
          Redefinir Senha
        </a>
        <p>O link expira em 1 hora.</p>
      `
    }
  };

  // Seleciona o template
  const template = templates[tipo] || templates.verificacao;

  try {
    await transporter.sendMail({
      from: `"Sistema de Cadastro" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: template.subject,
      html: template.html,
      text: template.html.replace(/<[^>]*>?/gm, '')
    });

    console.log(`E-mail de ${tipo} enviado para ${to}`);
  } catch (err) {
    console.error('Erro ao enviar e-mail:', err);
    throw new Error('Erro no envio de e-mail. Tente novamente.');
  }
}

module.exports = { enviarEmail };