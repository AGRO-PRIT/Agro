// models/model-usuario.js
const pool = require("../../config/pool-conexoes");
const moment = require("moment");
const bcrypt = require("bcryptjs");
const { body, validationResult } = require("express-validator");




const UsuarioModel = {
  // Regras de validação
  regrasValidacao: [
    body("email")
      .isEmail()
      .withMessage("E-mail inválido!")
      .normalizeEmail(),
    body("nome_completo")
      .trim()
      .isLength({ min: 5, max: 100 })
      .withMessage("Nome deve conter de 5 a 100 caracteres!"),
    body("senha")
      .isLength({ min: 6 })
      .withMessage("A senha deve ter pelo menos 6 caracteres!")
      .matches(/^(?=.*[A-Za-z])(?=.*\d).{6,}$/)
      .withMessage("Senha deve conter letras e números")
  ],

  // Buscar usuário por ID
  encontrarPorId: async (id) => {
    try {
      const query = "SELECT * FROM Usuarios WHERE id = ?";
      const [rows] = await pool.query(query, [id]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error("Erro ao buscar usuário por ID:", error);
      throw error;
    }
  },

  // Buscar usuário por email
  buscarPorEmail: async (email) => {
    try {
      const query = "SELECT * FROM Usuarios WHERE Email = ?";
      const [rows] = await pool.query(query, [email]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error("Erro ao buscar usuário por email:", error);
      throw error;
    }
  },

  // // Verificar se email já existe
  // findByEmail: async (email) => {
  //   try {
  //     const query = "SELECT * FROM Usuarios WHERE Email = ?";
  //     const [rows] = await pool.query(query, [email]);
  //     return rows.length > 0 ? rows[0] : null;
  //   } catch (error) {
  //     console.error("Erro ao verificar email:", error);
  //     throw error;
  //   }
  // },

  // Criar novo usuário
  create: async (userData) => {
    try {
      const { NomeCompleto, Email, Senha, Telefone, DataNascimento, LogradouroId } = userData;

      const SenhaHash  = await bcrypt.hash(Senha, 10);

      // Preparar os dados para inserção
      const data = {
        NomeCompleto,
        Email,
        Senha: SenhaHash ,
        Telefone: Telefone || null,
        DataNascimento: DataNascimento ? moment(DataNascimento).format('YYYY-MM-DD') : null,
        LogradouroId: LogradouroId || null
      };

      // Construir a query dinamicamente
      const fields = Object.keys(data).filter(key => data[key] !== null);
      const values = fields.map(field => data[field]);
      const placeholders = fields.map(() => '?').join(', ');
      
      const query = `INSERT INTO Usuarios (${fields.join(', ')}) VALUES (${placeholders})`;
      
      const [result] = await pool.query(query, values);
      return result.insertId;
    } catch (error) {
      console.error("Erro ao criar usuário:", error);
      throw error;
    }
  },

  // Atualizar usuário
  atualizar: async (id, userData) => {
    try {
      const { nome_completo, email, telefone, data_nascimento, logradouro_id } = userData;

      // Preparar os dados para atualização
      const data = {
        NomeCompleto: nome_completo,
        Email: email,
        Telefone: telefone || null,
        DataNascimento: data_nascimento ? moment(data_nascimento).format('YYYY-MM-DD') : null,
        LogradouroId: logradouro_id || null,
      };

      // Construir a query dinamicamente
      const updates = Object.entries(data)
        .filter(([_, value]) => value !== undefined)
        .map(([key, _]) => `${key} = ?`);
      
      const values = Object.entries(data)
        .filter(([_, value]) => value !== undefined)
        .map(([_, value]) => value);
      
      // Adicionar o ID no final dos valores
      values.push(id);
      
      const query = `UPDATE Usuarios SET ${updates.join(', ')} WHERE id = ?`;
      
      const [result] = await pool.query(query, values);
      return result.affectedRows > 0;
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error);
      throw error;
    }
  },

  // Excluir usuário
  excluir: async (id) => {
    try {
      const query = "DELETE FROM Usuarios WHERE id = ?";
      const [result] = await pool.query(query, [id]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error("Erro ao excluir usuário:", error);
      throw error;
    }
  },

  // Listar usuários com paginação
  listarComPaginacao: async (offset, limite) => {
    try {
      // Consulta para obter os usuários com paginação
      const queryUsuarios = `
        SELECT * FROM Usuarios
        ORDER BY NomeCompleto
        LIMIT ? OFFSET ?
      `;
      
      // Consulta para obter o total de usuários
      const queryTotal = "SELECT COUNT(*) as total FROM Usuarios";
      
      // Executar as consultas
      const [usuarios] = await pool.query(queryUsuarios, [limite, offset]);
      const [totalResult] = await pool.query(queryTotal);
      
      return {
        usuarios,
        total: totalResult[0].total
      };
    } catch (error) {
      console.error("Erro ao listar usuários:", error);
      throw error;
    }
  },

  // Alterar senha do usuário
  alterarSenha: async (id, NovaSenha) => { // PascalCase para consistência
    try {
      const SenhaHash = await bcrypt.hash(NovaSenha, 10);
      
      // Corrigido para usar 'Senha' que é o nome do campo na tabela
      const query = "UPDATE Usuarios SET Senha = ? WHERE id = ?";
      const [result] = await pool.query(query, [SenhaHash, id]);
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error("Erro ao alterar senha:", error);
      throw error;
    }
  }
};

module.exports = UsuarioModel;