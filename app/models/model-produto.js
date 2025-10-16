const pool = require("../../config/pool-conexoes");
const { removeImg } = require("../utils/removeImg");

const ProdutoModel = {
  // Buscar produto por ID
// NO model-produto.js - ATUALIZE a query:
buscarPorId: async (id) => {
    try {
        const query = `
            SELECT 
                p.*, 
                c.TituloCategoria,
                v.NomeFantasia,
                v.RazaoSocial,
                CASE 
                  WHEN p.Peso IS NOT NULL AND p.Peso != '' THEN CONCAT(p.NomeProduto, ' (', p.Peso, ')')
                  ELSE p.NomeProduto
                END as NomeProdutoComPeso,
                (SELECT COUNT(*) FROM Avaliacoes WHERE VendedorId = p.VendedorId) as TotalAvaliacoes,
                (SELECT AVG(Nota) FROM Avaliacoes WHERE VendedorId = p.VendedorId) as NotaMedia
            FROM Produtos p 
            JOIN Categorias c ON p.CategoriaId = c.id 
            JOIN Vendedores v ON p.VendedorId = v.id
            WHERE p.id = ?
        `;
        const [rows] = await pool.query(query, [id]);
        return rows.length > 0 ? rows[0] : null;
    } catch (error) {
        console.error("Erro ao buscar produto por ID:", error);
        throw error;
    }
},


buscarPorVendedor: async (vendedorId) => {
  try {
    const query = `
      SELECT 
        p.*, 
        c.TituloCategoria,
        v.NomeFantasia,
        CAST(p.Valor AS DECIMAL(10,2)) as Valor,
        CASE 
          WHEN p.Peso IS NOT NULL AND p.Peso != '' THEN CONCAT(p.NomeProduto, ' (', p.Peso, ')')
          ELSE p.NomeProduto
        END as NomeProdutoComPeso
      FROM Produtos p 
      JOIN Categorias c ON p.CategoriaId = c.id 
      JOIN Vendedores v ON p.VendedorId = v.id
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



  criar: async (produtoData) => {
  try {
    const { VendedorId, DescricaoProduto, NomeProduto, Valor, Quantidade, Peso, CategoriaId, ImgProduto, ImgPath, Ativo } = produtoData;

    const query = `
      INSERT INTO Produtos 
      (VendedorId, DescricaoProduto, NomeProduto, Valor, Quantidade, Peso, CategoriaId, ImgProduto, ImgPath, Ativo) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const [result] = await pool.query(query, [
      VendedorId, 
      DescricaoProduto, 
      NomeProduto, 
      Valor,
      Quantidade,
      Peso,
      CategoriaId, 
      ImgProduto,
      ImgPath,
      Ativo 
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
      const { DescricaoProduto, NomeProduto, Valor, Quantidade, Peso, CategoriaId, ImgProduto, ImgPath, Ativo } = produtoData;

      let query, params;
      
      if (ImgPath) {
        query = `
          UPDATE Produtos 
          SET DescricaoProduto = ?, NomeProduto = ?, Valor = ?, Quantidade = ?, Peso = ?, CategoriaId = ?, ImgProduto = ?, ImgPath = ?, Ativo = ?
          WHERE id = ?
        `;
        params = [DescricaoProduto, NomeProduto, Valor, Quantidade, Peso, CategoriaId, ImgProduto, ImgPath, Ativo, id];
      } else {
        query = `
          UPDATE Produtos 
          SET DescricaoProduto = ?, NomeProduto = ?, Valor = ?, Quantidade = ?, Peso = ?, CategoriaId = ?, Ativo = ?
          WHERE id = ?
        `;
        params = [DescricaoProduto, NomeProduto, Valor, Quantidade, Peso, CategoriaId, Ativo, id];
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