-- Script para testar o sistema de planos
-- Execute este script após criar as tabelas principais

-- Inserir dados de teste (se não existirem)

-- Inserir usuário vendedor de teste
INSERT IGNORE INTO Usuarios (id, Celular, Email, NomeCompleto, DataNascimento, Ativo) 
VALUES (999, '11999999999', 'vendedor.teste@agrobox.com', 'Vendedor Teste', '1990-01-01', 1);

-- Inserir vendedor de teste
INSERT IGNORE INTO Vendedores (id, UsuarioId, CNPJ) 
VALUES (999, 999, '12.345.678/0001-99');

-- Verificar se as tabelas de planos existem
CREATE TABLE IF NOT EXISTS `Planosvendedores` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`VendedorId` INTEGER NOT NULL,
	`TipoPlano` ENUM('Essencial', 'Equilíbrio', 'Vitalidade') NOT NULL,
	`DataInicio` DATE NOT NULL,
	`DataExpiracao` DATE NOT NULL,
	`Ativo` TINYINT(1) DEFAULT 1,
	`created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY(`id`)
);

CREATE TABLE IF NOT EXISTS `PagamentosPlanos` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`VendedorId` INTEGER NOT NULL,
	`PlanoId` INTEGER,
	`PaymentId` VARCHAR(255),
	`Valor` DECIMAL(10,2) NOT NULL,
	`Status` ENUM('pendente', 'aprovado', 'rejeitado') DEFAULT 'pendente',
	`TipoPlano` VARCHAR(50) NOT NULL,
	`MesesDuracao` INTEGER NOT NULL,
	`DataPagamento` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY(`id`)
);

CREATE TABLE IF NOT EXISTS `ProdutosDestaque` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`ProdutoId` INTEGER NOT NULL,
	`VendedorId` INTEGER NOT NULL,
	`DataInicio` DATE NOT NULL,
	`DataExpiracao` DATE NOT NULL,
	`ValorPago` DECIMAL(10,2) NOT NULL,
	`Ativo` TINYINT(1) DEFAULT 1,
	`created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY(`id`)
);

-- Adicionar campos de destaque aos produtos se não existirem
ALTER TABLE `Produtos` 
ADD COLUMN IF NOT EXISTS `DestaqueManual` TINYINT(1) DEFAULT 0,
ADD COLUMN IF NOT EXISTS `DestaquePlano` TINYINT(1) DEFAULT 0;

-- Exemplo de como ativar um plano Essencial para o vendedor de teste
-- INSERT INTO Planosvendedores (VendedorId, TipoPlano, DataInicio, DataExpiracao, Ativo)
-- VALUES (999, 'Essencial', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 MONTH), 1);

-- Consultas úteis para verificar o sistema:

-- Verificar planos ativos
-- SELECT v.id, u.NomeCompleto, p.TipoPlano, p.DataInicio, p.DataExpiracao 
-- FROM Vendedores v 
-- JOIN Usuarios u ON v.UsuarioId = u.id 
-- LEFT JOIN Planosvendedores p ON v.id = p.VendedorId AND p.Ativo = 1;

-- Verificar pagamentos de planos
-- SELECT * FROM PagamentosPlanos ORDER BY DataPagamento DESC;

-- Verificar produtos em destaque
-- SELECT p.NomeProduto, p.DestaqueManual, p.DestaquePlano, v.id as VendedorId
-- FROM Produtos p 
-- JOIN Vendedores v ON p.VendedorId = v.id 
-- WHERE p.DestaqueManual = 1 OR p.DestaquePlano = 1;