CREATE TABLE `Usuarios` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`LogradouroId` INTEGER,
	`Celular` VARCHAR(15) NOT NULL UNIQUE,
	`Email` VARCHAR(255) NOT NULL UNIQUE,
	`NomeCompleto` VARCHAR(100) NOT NULL,
	`DataNascimento` DATE,
	PRIMARY KEY(`id`)
);


CREATE TABLE `Vendedores` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`UsuarioId` INTEGER NOT NULL UNIQUE,
	`CNPJ` VARCHAR(18) NOT NULL UNIQUE,
	`LicencasDocumentos` BLOB,
	`RazaoSocial` VARCHAR(150),
	`NomeFantasia` VARCHAR(100),
	`RedeSociaisId` INTEGER,
	PRIMARY KEY(`id`)
);


CREATE TABLE `Logradouro` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`Numero` VARCHAR(10) NOT NULL,
	`CEP` VARCHAR(9) NOT NULL,
	`Complemento` VARCHAR(50) NOT NULL,
	PRIMARY KEY(`id`)
);


CREATE TABLE `Eventos` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`UsuarioId` INTEGER NOT NULL,
	`DescriçãoEvento` VARCHAR(255) NOT NULL,
	`LogradouroId` INTEGER,
	`ImgEvento` BLOB NOT NULL,
	`LinkEvento` VARCHAR(2048) NOT NULL,
	`ValorEvento` DECIMAL NOT NULL,
	`NomeEvento` VARCHAR(255) NOT NULL,
	PRIMARY KEY(`id`)
);


CREATE TABLE `Produtos` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`VendedorId` INTEGER NOT NULL,
	`DescricaoProduto` VARCHAR(255) NOT NULL,
	`NomeProduto` VARCHAR(255) NOT NULL,
	`Valor` DECIMAL NOT NULL,
	`CategoriaId` INTEGER NOT NULL,
	`ImgProduto` BLOB NOT NULL,
	PRIMARY KEY(`id`)
);


CREATE TABLE `Categorias` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`TituloCategoria` VARCHAR(255),
	PRIMARY KEY(`id`)
);


CREATE TABLE `Avaliacaoes` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`ClienteId` INTEGER NOT NULL,
	`ProdutoId` INTEGER NOT NULL,
	`Nota` INTEGER NOT NULL,
	`Comentario` VARCHAR(255),
	`DataAvaliacao` DATETIME NOT NULL,
	`imgAvaliacao` BLOB,
	PRIMARY KEY(`id`)
);


CREATE TABLE `Carrinhos` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`Produtosid` INTEGER NOT NULL,
	`ClienteId` INTEGER NOT NULL,
	`Quantidade` INTEGER UNSIGNED NOT NULL,
	`ValorSubtotal` DECIMAL NOT NULL,
	PRIMARY KEY(`id`)
);


CREATE TABLE `Transacoes` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`CarrinhoId` INTEGER NOT NULL,
	`StatusId` INTEGER NOT NULL,
	`MetodoPagamento` VARCHAR(255) NOT NULL,
	`NotaFiscalId` INTEGER NOT NULL,
	`DataTransacao` DATETIME NOT NULL,
	`ValorTotal` DECIMAL,
	PRIMARY KEY(`id`)
);


CREATE TABLE `Status` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`TituloStatus` ENUM('A pagar', 'Em andamento ', 'Finalizado', 'Cancelado ', 'Pedido Realizado', 'Pagamento Confirmado ', 'Em transporte ', 'Pedido Entregue', 'Preparado') NOT NULL,
	PRIMARY KEY(`id`)
);


CREATE TABLE `NotasFiscais` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`Transacaoid` INTEGER NOT NULL,
	`NumeroNota` VARCHAR(50) NOT NULL,
	`Serie` VARCHAR(10) NOT NULL,
	`DataEmissao` DATETIME NOT NULL,
	`ChaveAcesso` VARCHAR(44) NOT NULL,
	PRIMARY KEY(`id`)
);


CREATE TABLE `Cliente` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`UsuarioId` INTEGER NOT NULL,
	`CPF` VARCHAR(14) NOT NULL UNIQUE,
	PRIMARY KEY(`id`)
);


CREATE TABLE `RedesSociais` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`NomeRedeSocial` VARCHAR(255),
	PRIMARY KEY(`id`)
);


CREATE TABLE `Perfil` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`FotoPerfil` BLOB,
	`UsuarioId` INTEGER NOT NULL,
	PRIMARY KEY(`id`)
);


ALTER TABLE `Usuarios`
ADD FOREIGN KEY(`LogradouroId`) REFERENCES `Logradouro`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `vendedores`
ADD FOREIGN KEY(`UsuarioId`) REFERENCES `Usuarios`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `Eventos`
ADD FOREIGN KEY(`LogradouroId`) REFERENCES `Logradouro`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `Produtos`
ADD FOREIGN KEY(`VendedorId`) REFERENCES `vendedores`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `Produtos`
ADD FOREIGN KEY(`CategoriaId`) REFERENCES `Categorias`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `Carrinhos`
ADD FOREIGN KEY(`Produtosid`) REFERENCES `Produtos`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `Avaliacaoes`
ADD FOREIGN KEY(`ProdutoId`) REFERENCES `Produtos`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `Transacoes`
ADD FOREIGN KEY(`StatusId`) REFERENCES `Status`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `Transacoes`
ADD FOREIGN KEY(`CarrinhoId`) REFERENCES `Carrinhos`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `NotasFiscais`
ADD FOREIGN KEY(`Transacaoid`) REFERENCES `Transacoes`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `Usuarios`
ADD FOREIGN KEY(`id`) REFERENCES `Cliente`(`UsuarioId`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `Carrinhos`
ADD FOREIGN KEY(`ClienteId`) REFERENCES `Cliente`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `Eventos`
ADD FOREIGN KEY(`UsuarioId`) REFERENCES `Usuarios`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `Vendedores`
ADD FOREIGN KEY(`RedeSociaisId`) REFERENCES `RedesSociais`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `Avaliacaoes`
ADD FOREIGN KEY(`ClienteId`) REFERENCES `Cliente`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `Perfil`
ADD FOREIGN KEY(`UsuarioId`) REFERENCES `Usuarios`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;

-- Adicionar campo Ativo à tabela Usuarios
ALTER TABLE `Usuarios` ADD COLUMN `Ativo` TINYINT(1) DEFAULT 1;

-- Criar tabela Denuncias
CREATE TABLE `Denuncias` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`tipo` ENUM('erro_sistema', 'comentario', 'produto', 'evento', 'usuario') NOT NULL,
	`id_item` INTEGER,
	`usuario_denunciante` INTEGER NOT NULL,
	`motivo` TEXT,
	`status` ENUM('pendente', 'resolvido') DEFAULT 'pendente',
	`data_denuncia` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY(`id`)
);

ALTER TABLE `Denuncias`
ADD FOREIGN KEY(`usuario_denunciante`) REFERENCES `Usuarios`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;



--  parte de inserção de categorias que eu coloquei
INSERT INTO Categorias (TituloCategoria) VALUES
('Frutas'),
('Verduras'),
('Legumes'),
('Grãos'),
('Cereais'),
('Laticínios'),
('Ervas'),
('Raízes'),
('Bebidas Naturais'),
('Produtos Integrais');

-- Criar tabela Favoritoseventos para favoritar eventos por consumidores
CREATE TABLE `Favoritoseventos` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`usuarioId` INTEGER NOT NULL,
	`eventoId` INTEGER NOT NULL,
	`created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY(`id`),
	UNIQUE KEY `unique_fav` (`usuarioId`, `eventoId`)
);

ALTER TABLE `Favoritoseventos`
ADD FOREIGN KEY(`usuarioId`) REFERENCES `Usuarios`(`id`)
ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `Favoritoseventos`
ADD FOREIGN KEY(`eventoId`) REFERENCES `Eventos`(`id`)
ON UPDATE CASCADE ON DELETE CASCADE;

-- Criar tabela Planosvendedores se não existir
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

ALTER TABLE `Planosvendedores`
ADD FOREIGN KEY(`VendedorId`) REFERENCES `Vendedores`(`id`)
ON UPDATE CASCADE ON DELETE CASCADE;

-- Criar tabela ProdutosDestaque se não existir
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

ALTER TABLE `ProdutosDestaque`
ADD FOREIGN KEY(`ProdutoId`) REFERENCES `Produtos`(`id`)
ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE `ProdutosDestaque`
ADD FOREIGN KEY(`VendedorId`) REFERENCES `Vendedores`(`id`)
ON UPDATE CASCADE ON DELETE CASCADE;

-- Adicionar campos de destaque aos produtos se não existirem
ALTER TABLE `Produtos` 
ADD COLUMN IF NOT EXISTS `DestaqueManual` TINYINT(1) DEFAULT 0,
ADD COLUMN IF NOT EXISTS `DestaquePlano` TINYINT(1) DEFAULT 0;

-- Criar tabela Admin
CREATE TABLE `Admin` (
	`id` INTEGER NOT NULL AUTO_INCREMENT UNIQUE,
	`email` VARCHAR(255) NOT NULL UNIQUE,
	`senha` VARCHAR(255) NOT NULL,
	`nome` VARCHAR(100) NOT NULL,
	`ativo` TINYINT(1) DEFAULT 1,
	`created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY(`id`)
);

-- Inserir admin padrão (senha: admin123)
INSERT INTO Admin (email, senha, nome) VALUES 
('admin@agrobox.com', '$2b$10$zHDbPlqyrfqVu4Uj7HZpY.9qJJ.LrEwgFf618JtxEFE66tuQGWRhy', 'Administrador');

-- Criar tabela PagamentosPlanos para registrar pagamentos de planos
CREATE TABLE `PagamentosPlanos` (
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

ALTER TABLE `PagamentosPlanos`
ADD FOREIGN KEY(`VendedorId`) REFERENCES `Vendedores`(`id`)
ON UPDATE CASCADE ON DELETE CASCADE;
