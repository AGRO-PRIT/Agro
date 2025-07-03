const pool = require("../../config/pool-conexoes");
const { removeImg } = require("../utils/removeImg");

const ProdutoModel = {
  // Buscar produto por ID
  buscarPorId: async (id) => {
    try {
      const query = `
        SELECT p.*, c.TituloCategoria,
        CASE 
          WHEN p.ImgProduto IS NOT NULL THEN 'banco'
          WHEN p.ImgPath IS NOT NULL THEN 'pasta'
          ELSE null
        END as tipo_imagem
        FROM Produtos p 
        JOIN Categorias c ON p.CategoriaId = c.id 
        WHERE p.id = ?
      `;
      const [rows] = await pool.query(query, [id]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error("Erro ao buscar produto por ID:", error);
      throw error;
    }
  },

  // // Buscar produtos por vendedor
  // buscarPorVendedor: async (vendedorId) => {
  //   try {
  //     const query = `
  //       SELECT p.*, c.TituloCategoria 
  //       FROM Produtos p 
  //       JOIN Categorias c ON p.CategoriaId = c.id 
  //       WHERE p.VendedorId = ?
  //       ORDER BY p.id DESC
  //     `;
  //     const [rows] = await pool.query(query, [vendedorId]);
  //     return rows;
  //   } catch (error) {
  //     console.error("Erro ao buscar produtos por vendedor:", error);
  //     throw error;
  //   }
  // },

  buscarPorVendedor: async (vendedorId) => {
  try {
    const query = `
      SELECT p.*, c.TituloCategoria,
      CAST(p.Valor AS DECIMAL(10,2)) as Valor
      FROM Produtos p 
      JOIN Categorias c ON p.CategoriaId = c.id 
      WHERE p.VendedorId = ?
      ORDER BY p.id DESC
    `;
    const [rows] = await pool.query(query, [vendedorId]);
    return rows;
  } catch (error) {
    console.error("Erro ao buscar produtos por vendedor:", error);
    throw error;
  }
},

  // // Criar novo produto
  // criar: async (produtoData) => {
  //   try {
  //     const { VendedorId, DescricaoProduto, NomeProduto, Valor, CategoriaId, ImgProduto } = produtoData;

  //     const query = `
  //       INSERT INTO Produtos 
  //       (VendedorId, DescricaoProduto, NomeProduto, Valor, CategoriaId, ImgProduto) 
  //       VALUES (?, ?, ?, ?, ?, ?)
  //     `;
      
  //     const [result] = await pool.query(query, [
  //       VendedorId, 
  //       DescricaoProduto, 
  //       NomeProduto, 
  //       Valor, 
  //       CategoriaId, 
  //       ImgProduto
  //     ]);
      
  //     return result.insertId;
  //   } catch (error) {
  //     console.error("Erro ao criar produto:", error);
  //     throw error;
  //   }
  // },

  criar: async (produtoData) => {
  try {
    const { VendedorId, DescricaoProduto, NomeProduto, Valor, Quantidade, CategoriaId, ImgProduto, ImgPath } = produtoData;

    const query = `
      INSERT INTO Produtos 
      (VendedorId, DescricaoProduto, NomeProduto, Valor, Quantidade, CategoriaId, ImgProduto, ImgPath) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const [result] = await pool.query(query, [
      VendedorId, 
      DescricaoProduto, 
      NomeProduto, 
      Valor,
      Quantidade,
      CategoriaId, 
      ImgProduto,
      ImgPath
    ]);
    
    return result.insertId;
  } catch (error) {
    console.error("Erro ao criar produto:", error);
    throw error;
  }
},

  // Atualizar produto
  atualizar: async (id, produtoData) => {
    try {
      const { DescricaoProduto, NomeProduto, Valor, CategoriaId, ImgProduto } = produtoData;

      let query, params;
      
      if (ImgProduto) {
        query = `
          UPDATE Produtos 
          SET DescricaoProduto = ?, NomeProduto = ?, Valor = ?, CategoriaId = ?, ImgProduto = ? 
          WHERE id = ?
        `;
        params = [DescricaoProduto, NomeProduto, Valor, CategoriaId, ImgProduto, id];
      } else {
        query = `
          UPDATE Produtos 
          SET DescricaoProduto = ?, NomeProduto = ?, Valor = ?, CategoriaId = ? 
          WHERE id = ?
        `;
        params = [DescricaoProduto, NomeProduto, Valor, CategoriaId, id];
      }

      const [result] = await pool.query(query, params);
      
      if (result.affectedRows === 0) {
        throw new Error('Produto não encontrado');
      }
      
      return true;
    } catch (error) {
      console.error("Erro ao atualizar produto:", error);
      throw error;
    }
  },

  // Deletar produto
  deletar: async (id) => {
    try {
      const query = "DELETE FROM Produtos WHERE id = ?";
      const [result] = await pool.query(query, [id]);
      
      if (result.affectedRows === 0) {
        throw new Error('Produto não encontrado');
      }
      
      return true;
    } catch (error) {
      console.error("Erro ao deletar produto:", error);
      throw error;
    }
  },

  // Listar todas as categorias
  listarCategorias: async () => {
    try {
      const query = "SELECT * FROM Categorias ORDER BY TituloCategoria";
      const [rows] = await pool.query(query);
      return rows;
    } catch (error) {
      console.error("Erro ao listar categorias:", error);
      throw error;
    }
  }
};

module.exports = ProdutoModel;