// utils/cronJobs.js
const cron = require('node-cron');
const pool = require('../../config/pool-conexoes');
const { verificarDestaquesExpirados, atualizarDestaquesPorPlano } = require('./planoUtils');

// Verificar planos e destaques expirados diariamente
cron.schedule('0 0 * * *', async () => {
  try {
    console.log(' Verificando planos e destaques expirados...');
    
    // Desativar planos expirados
    const [planosExpirados] = await pool.query(`
      UPDATE PlanosVendedores 
      SET Ativo = 0 
      WHERE DataExpiracao < CURDATE() 
      AND Ativo = 1
    `);
    
    console.log(`${planosExpirados.affectedRows} planos expirados desativados`);
    
    // Verificar destaques individuais expirados
    const destaqueExpirados = await verificarDestaquesExpirados();
    console.log(` ${destaqueExpirados} destaques individuais expirados removidos`);
    
    // Atualizar destaques para vendedores com planos ativos
    const [vendedoresComPlano] = await pool.query(`
      SELECT DISTINCT VendedorId 
      FROM PlanosVendedores 
      WHERE Ativo = 1 
      AND DataExpiracao >= CURDATE()
    `);
    
    for (const vendedor of vendedoresComPlano) {
      await atualizarDestaquesPorPlano(vendedor.VendedorId);
    }
    
    console.log(`✅ Destaques atualizados para ${vendedoresComPlano.length} Vendedores`);
    
  } catch (error) {
    console.error(' Erro no cron job:', error);
  }
});

// Verificar planos que vão expirar em 3 dias (para notificações)
cron.schedule('0 9 * * *', async () => {
  try {
    const [planosExpirando] = await pool.query(`
      SELECT p.*, v.NomeFantasia, u.Email 
      FROM PlanosVendedores p
      JOIN Vendedores v ON p.VendedorId = v.id
      JOIN Usuarios u ON v.UsuarioId = u.id
      WHERE p.DataExpiracao = DATE_ADD(CURDATE(), INTERVAL 3 DAY)
      AND p.Ativo = 1
    `);
    
    console.log(` ${planosExpirando.length} planos expiram em 3 dias`);
    
  } catch (error) {
    console.error('Erro na verificação de expiração:', error);
  }
});

module.exports = { cron };