// const jwt = require('jsonwebtoken');

// /**
//  * Gera um token JWT com os dados fornecidos.
//  * @param {Object} dados - Informações para incluir no token (ex: id, email)
//  * @returns {string} - Token assinado
//  */
// function gerarToken(dados) {
//   return jwt.sign(dados, process.env.JWT_SECRET, { expiresIn: '1h' });
// }

// /**
//  * Verifica a validade de um token JWT.
//  * @param {string} token - Token recebido por URL
//  * @returns {Object|null} - Dados decodificados ou null se inválido
//  */
// function verificarToken(token) {
//   try {
//     return jwt.verify(token, process.env.JWT_SECRET);
//   } catch (err) {
//     return null;
//   }
// }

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
