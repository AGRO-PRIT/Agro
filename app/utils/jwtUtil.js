

const jwt = require('jsonwebtoken');

const segredo = process.env.JWT_SECRET || 'seuSegredoSuperSecreto';

// Gerar token
const gerarToken = (dados) => {
  return jwt.sign(dados, segredo, { expiresIn: '24h' });
};

// Verificar token
const verificarToken = (token) => {
  try {
    return jwt.verify(token, segredo);
  } catch (error) {
    console.error('Erro na verificação do token:', error);
    return null;
  }
};

module.exports = { gerarToken, verificarToken };
