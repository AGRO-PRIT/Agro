-- Script SIMPLIFICADO: Planos para Consumidores

-- 1. Criar tabela Planosconsumidores
CREATE TABLE IF NOT EXISTS `Planosconsumidores` (
    `id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
    `UsuarioId` INTEGER NOT NULL,
    `TipoPlano` ENUM('Essencial', 'Equilíbrio', 'Vitalidade') NOT NULL,
    `DataInicio` DATE NOT NULL,
    `DataExpiracao` DATE NOT NULL,
    `Ativo` TINYINT(1) DEFAULT 1,
    `DataCriacao` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `DataAtualizacao` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY(`id`),
    FOREIGN KEY(`UsuarioId`) REFERENCES `Usuarios`(`id`) ON UPDATE CASCADE ON DELETE CASCADE
);

-- 2. Remover funcionalidades de destaque
DROP TABLE IF EXISTS `ProdutosDestaque`;
ALTER TABLE `Produtos` DROP COLUMN IF EXISTS `DestaqueManual`;
ALTER TABLE `Produtos` DROP COLUMN IF EXISTS `DestaquePlano`;

-- 3. Limpar tabela de planos de vendedores
TRUNCATE TABLE `Planosvendedores`;