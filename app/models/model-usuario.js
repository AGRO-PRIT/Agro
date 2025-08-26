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
      .withMessage("E-mail inválido!"),
    body("nome_completo")
      .isLength({ min: 5, max: 100 })
      .withMessage("Nome deve conter de 5 a 100 caracteres!"),
    body("senha")
      .isLength({ min: 6 })
      .withMessage("A senha deve ter pelo menos 6 caracteres!")
  ],


// atualizarLogradouro: async (usuarioId, logradouroId) => {
//   try {
//     const query = "UPDATE Usuarios SET LogradouroId = ? WHERE id = ?";
//     const [result] = await pool.query(query, [logradouroId, usuarioId]);
//     return result.affectedRows > 0;
//   } catch (error) {
//     console.error("Erro ao atualizar logradouro do usuário:", error);
//     throw error;
//   }
// },

  // Buscar usuário por ID
  findId: async (id) => {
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

  // Verificar se email já existe
  findByEmail: async (email) => {
    try {
      const query = "SELECT * FROM Usuarios WHERE Email = ?";
      const [rows] = await pool.query(query, [email]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error("Erro ao verificar email:", error);
      throw error;
    }
  },

  // Criar novo usuário
  create: async (userData) => {
    try {
      const { NomeCompleto, Email, Senha, Celular, DataNascimento } = userData;

      // Preparar os dados para inserção
      const data = {
        NomeCompleto,
        Email,
        Senha,
        Celular: Celular || null,
        DataNascimento: DataNascimento ? moment(DataNascimento).format('YYYY-MM-DD') : null,
        EmailVerificado: 0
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

  // // Atualizar usuário
  // atualizar: async (id, userData) => {
  //   try {
  //     const { nome_completo, email, Celular, data_nascimento } = userData;

  //     // Preparar os dados para atualização
  //     const data = {
  //       NomeCompleto: nome_completo,
  //       Email: email,
  //       Celular: Celular || null,
  //       DataNascimento: data_nascimento ? moment(data_nascimento).format('YYYY-MM-DD') : null,
  //     };

  //     // Construir a query dinamicamente
  //     const updates = Object.entries(data)
  //       .filter(([_, value]) => value !== undefined)
  //       .map(([key, _]) => `${key} = ?`);
      
  //     const values = Object.entries(data)
  //       .filter(([_, value]) => value !== undefined)
  //       .map(([_, value]) => value);
      
  //     // Adicionar o ID no final dos valores
  //     values.push(id);
      
  //     const query = `UPDATE Usuarios SET ${updates.join(', ')} WHERE id = ?`;
      
  //     const [result] = await pool.query(query, values);
  //     return result.affectedRows > 0;
  //   } catch (error) {
  //     console.error("Erro ao atualizar usuário:", error);
  //     throw error;
  //   }
  // },


  // No model-usuario.js
atualizar: async (id, userData) => {
    try {
        // Preparar os dados para atualização
        const updates = [];
        const values = [];
        
        // Adicionar apenas os campos que foram fornecidos
        if (userData.nome_completo !== undefined) {
            updates.push("NomeCompleto = ?");
            values.push(userData.nome_completo);
        }
        
        if (userData.email !== undefined) {
            updates.push("Email = ?");
            values.push(userData.email);
        }
        
        if (userData.Celular !== undefined) {
            updates.push("Celular = ?");
            values.push(userData.Celular || null);
        }
        
        if (userData.data_nascimento !== undefined) {
            updates.push("DataNascimento = ?");
            values.push(userData.data_nascimento ? 
                moment(userData.data_nascimento).format('YYYY-MM-DD') : null);
        }
        
        // Se não houver campos para atualizar, retornar
        if (updates.length === 0) {
            return false;
        }
        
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

  remover: async (usuarioId) => {
    try {
        const query = "DELETE FROM Usuarios WHERE id = ?";
        await pool.query(query, [usuarioId]);
        return true;
    } catch (error) {
        console.error("Erro ao remover usuário:", error);
        throw error;
    }
},

  // Alterar senha do usuário
  alterarSenha: async (id, novaSenha) => {
    try {
      // Hash da nova senha
      const Senha = await bcrypt.hash(novaSenha, 10);
      
      const query = "UPDATE Usuarios SET Senha = ? WHERE id = ?";
      const [result] = await pool.query(query, [Senha, id]);
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error("Erro ao alterar senha:", error);
      throw error;
    }
  }
};

module.exports = UsuarioModel;