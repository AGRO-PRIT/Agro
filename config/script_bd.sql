CREATE DATABASE railway;
USE railway;

-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: agrobox
-- ------------------------------------------------------
-- Server version	8.0.42

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `admin`
--

DROP TABLE IF EXISTS `Admin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Admin` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `senha` varchar(255) NOT NULL,
  `nome` varchar(100) NOT NULL,
  `ativo` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin`
--

LOCK TABLES `Admin` WRITE;
/*!40000 ALTER TABLE `Admin` DISABLE KEYS */;
INSERT INTO `Admin` VALUES (1,'admin@agrobox.com','$2b$10$zHDbPlqyrfqVu4Uj7HZpY.9qJJ.LrEwgFf618JtxEFE66tuQGWRhy','Administrador',1,'2025-10-14 13:50:30');
/*!40000 ALTER TABLE `Admin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `avaliacoes`
--

DROP TABLE IF EXISTS `Avaliacoes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Avaliacoes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ClienteId` int NOT NULL,
  `ProdutoId` int NOT NULL,
  `VendedorId` int DEFAULT NULL,
  `Nota` int NOT NULL,
  `Comentario` varchar(255) DEFAULT NULL,
  `DataAvaliacao` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  KEY `ProdutoId` (`ProdutoId`),
  KEY `ClienteId` (`ClienteId`),
  KEY `VendedorId` (`VendedorId`),
  CONSTRAINT `Avaliacaoes_ibfk_1` FOREIGN KEY (`ProdutoId`) REFERENCES `Produtos` (`id`),
  CONSTRAINT `Avaliacaoes_ibfk_2` FOREIGN KEY (`ClienteId`) REFERENCES `Cliente` (`id`),
  CONSTRAINT `avaliacoes_ibfk_1` FOREIGN KEY (`VendedorId`) REFERENCES `Vendedores` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `avaliacoes`
--

LOCK TABLES `Avaliacoes` WRITE;
/*!40000 ALTER TABLE `Avaliacoes` DISABLE KEYS */;
INSERT INTO `Avaliacoes` VALUES (14,19,11,10,5,'Amei!','2025-10-14 09:43:48'),(15,19,11,10,4,'bom','2025-10-14 10:04:46');
/*!40000 ALTER TABLE `Avaliacoes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `avaliacoes_imagens`
--

DROP TABLE IF EXISTS `Avaliacoes_imagens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Avaliacoes_imagens` (
  `id` int NOT NULL AUTO_INCREMENT,
  `AvaliacaoId` int NOT NULL,
  `imgPath` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `AvaliacaoId` (`AvaliacaoId`),
  CONSTRAINT `Avaliacoes_imagens_ibfk_1` FOREIGN KEY (`AvaliacaoId`) REFERENCES `Avaliacoes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `avaliacoes_imagens`
--

LOCK TABLES `Avaliacoes_imagens` WRITE;
/*!40000 ALTER TABLE `Avaliacoes_imagens` DISABLE KEYS */;
/*!40000 ALTER TABLE `Avaliacoes_imagens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `carrinhos`
--

DROP TABLE IF EXISTS `Carrinhos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Carrinhos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `Produtosid` int NOT NULL,
  `ClienteId` int NOT NULL,
  `Quantidade` int NOT NULL,
  `ValorSubtotal` decimal(10,0) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  UNIQUE KEY `unique_produto_cliente` (`Produtosid`,`ClienteId`),
  KEY `Produtosid` (`Produtosid`),
  KEY `ClienteId` (`ClienteId`),
  CONSTRAINT `Carrinhos_ibfk_1` FOREIGN KEY (`Produtosid`) REFERENCES `Produtos` (`id`),
  CONSTRAINT `Carrinhos_ibfk_2` FOREIGN KEY (`ClienteId`) REFERENCES `Cliente` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=236 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `carrinhos`
--

LOCK TABLES `Carrinhos` WRITE;
/*!40000 ALTER TABLE `Carrinhos` DISABLE KEYS */;
INSERT INTO `Carrinhos` VALUES (4,12,15,1,4),(8,14,15,3,20),(9,13,15,4,15),(22,3,15,1,6);
/*!40000 ALTER TABLE `Carrinhos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categorias`
--

DROP TABLE IF EXISTS `Categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Categorias` (
  `id` int NOT NULL AUTO_INCREMENT,
  `TituloCategoria` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias`
--

LOCK TABLES `Categorias` WRITE;
/*!40000 ALTER TABLE `Categorias` DISABLE KEYS */;
INSERT INTO `Categorias` VALUES (1,'Frutas'),(2,'Verduras'),(3,'Legumes'),(4,'Grãos'),(5,'Cereais'),(6,'Laticínios'),(7,'Ervas'),(8,'Raízes');
/*!40000 ALTER TABLE `Categorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cliente`
--

DROP TABLE IF EXISTS `Cliente`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Cliente` (
  `id` int NOT NULL AUTO_INCREMENT,
  `UsuarioId` int NOT NULL,
  `CPF` char(14) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  UNIQUE KEY `CPF` (`CPF`),
  KEY `UsuarioId` (`UsuarioId`),
  CONSTRAINT `Cliente_ibfk_1` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cliente`
--

LOCK TABLES `Cliente` WRITE;
/*!40000 ALTER TABLE `Cliente` DISABLE KEYS */;
INSERT INTO `Cliente` VALUES (4,4,'545.387.998-07'),(5,6,'734.862.477-27'),(6,7,'682.819.627-29'),(7,8,'666.666.566-66'),(8,10,'539.149.148-74'),(9,11,'231.321.321-32'),(10,12,'064.140.088-88'),(11,13,'313.131.313-13'),(12,15,'899.148.560-04'),(13,16,'989.888.770-20'),(14,17,'398.987.389-87'),(15,19,'202.320.232-03'),(16,20,'096.767.676-76'),(17,21,'098.776.635-57'),(18,22,'103.846.028-88'),(19,30,'463.785.638-76'),(20,31,'667.676.763-78'),(21,35,'111.232.444-34'),(22,36,'111.232.422-22'),(23,37,'345.678.998-76');
/*!40000 ALTER TABLE `Cliente` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `denuncias`
--

DROP TABLE IF EXISTS `Denuncias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Denuncias` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tipo` enum('erro_sistema','comentario','produto','evento','usuario') NOT NULL,
  `id_item` int DEFAULT NULL,
  `usuario_denunciante` int NOT NULL,
  `motivo` text,
  `status` enum('pendente','resolvido') DEFAULT 'pendente',
  `data_denuncia` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `anotacao_admin` text,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  KEY `usuario_denunciante` (`usuario_denunciante`),
  CONSTRAINT `denuncias_ibfk_1` FOREIGN KEY (`usuario_denunciante`) REFERENCES `Usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `denuncias`
--

LOCK TABLES `Denuncias` WRITE;
/*!40000 ALTER TABLE `Denuncias` DISABLE KEYS */;
INSERT INTO `Denuncias` VALUES (1,'comentario',12,30,'conteúdo ofensivo ','resolvido','2025-09-27 00:17:41','muito chatoo'),(2,'comentario',12,28,'violação de regras','pendente','2025-09-27 00:40:58',NULL);
/*!40000 ALTER TABLE `Denuncias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `eventos`
--

DROP TABLE IF EXISTS `Eventos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Eventos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `UsuarioId` int NOT NULL,
  `DescricaoEvento` varchar(255) NOT NULL,
  `LinkEvento` varchar(255) NOT NULL,
  `ValorEvento` decimal(10,0) DEFAULT NULL,
  `NomeEvento` varchar(255) DEFAULT NULL,
  `ImgPathEvento` varchar(255) DEFAULT NULL,
  `status` enum('pendente','aprovado_pendente_pagamento','aprovado_pago','rejeitado') DEFAULT 'pendente',
  `justificativa_rejeicao` text,
  `data_aprovacao` datetime DEFAULT NULL,
  `data_submissao` datetime DEFAULT CURRENT_TIMESTAMP,
  `data_evento` date DEFAULT NULL,
  `hora_evento` time DEFAULT NULL,
  `local` varchar(255) DEFAULT NULL,
  `data_inicio_anuncio` datetime DEFAULT NULL,
  `data_fim_anuncio` datetime DEFAULT NULL,
  `dias_anuncio` int NOT NULL DEFAULT '1',
  `valor_publicidade` decimal(10,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  KEY `UsuarioId` (`UsuarioId`),
  CONSTRAINT `Eventos_ibfk_2` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `eventos`
--

LOCK TABLES `Eventos` WRITE;
/*!40000 ALTER TABLE `Eventos` DISABLE KEYS */;
INSERT INTO `Eventos` VALUES (1,28,'rbvgbgfbfgbfb','http://localhost:3000/eventos',0,'efeferf','feiras.png','aprovado_pendente_pagamento',NULL,'2025-10-06 22:06:50','2025-10-06 22:06:06','2026-01-24','11:01:00','rfusrguyryu',NULL,NULL,7,70.00),(2,28,'rtgjuirththiug','http://localhost:3000/eventos',0,'evento 2','feiras.png','aprovado_pendente_pagamento',NULL,'2025-10-06 22:32:14','2025-10-06 22:31:52','2025-01-24','09:00:00','grtgtrgrt',NULL,NULL,1,10.00),(3,27,'Feira de produtos orgânicos com os melhores produtores da região. Venha conhecer alimentos frescos, saudáveis e sustentáveis direto do campo para sua mesa.','https://exemplo.com/feira-organicos',25,'Feira de Orgânicos do Campo','feiras.png','aprovado_pago',NULL,'2025-10-04 22:58:32','2025-10-01 22:58:32','2025-10-21','08:00:00','Praça Central - São Paulo, SP','2025-10-06 22:58:32','2025-11-05 22:58:32',30,300.00),(4,28,'Workshop prático sobre técnicas de cultivo sustentável, compostagem e manejo ecológico. Ideal para iniciantes e produtores experientes.','https://exemplo.com/workshop-cultivo',45,'Workshop de Cultivo Sustentável','feiras.png','aprovado_pago',NULL,'2025-10-05 22:58:32','2025-10-02 22:58:32','2025-10-26','14:00:00','Centro de Agricultura - Campinas, SP','2025-10-06 22:58:32','2025-11-05 22:58:32',30,300.00),(5,29,'Festival gastronômico com pratos preparados exclusivamente com ingredientes orgânicos e locais. Degustação, música e muito sabor!','https://exemplo.com/festival-gastronomico',35,'Festival Gastronômico Orgânico','feiras.png','aprovado_pago',NULL,'2025-10-03 22:58:32','2025-09-30 22:58:32','2025-10-31','18:00:00','Parque da Cidade - Ribeirão Preto, SP','2025-10-06 22:58:32','2025-11-05 22:58:32',30,300.00),(6,27,'Curso intensivo sobre agricultura familiar e técnicas de irrigação eficiente. Aprenda a otimizar sua produção com sustentabilidade.','https://exemplo.com/curso-agricultura',60,'Curso de Agricultura Familiar','feiras.png','aprovado_pago',NULL,'2025-10-05 22:58:32','2025-10-03 22:58:32','2025-11-05','09:00:00','Universidade Rural - Piracicaba, SP','2025-10-06 22:58:32','2025-11-05 22:58:32',30,300.00),(7,28,'Mercado de produtores locais com variedade de frutas, verduras, legumes e produtos artesanais. Apoie a agricultura local!','https://exemplo.com/mercado-produtores',0,'Mercado dos Produtores Locais','feiras.png','aprovado_pago',NULL,'2025-10-04 22:58:32','2025-10-02 22:58:32','2025-10-16','06:00:00','Mercado Municipal - Santos, SP','2025-10-06 22:58:32','2025-11-05 22:58:32',30,300.00),(8,28,'bgkjnbjgngfkbngjk','http://localhost:3000/eventos',1,'evento teste imagem','feiras.png','pendente',NULL,NULL,'2025-10-06 23:06:10','2027-01-24','03:03:00','frgr',NULL,NULL,4,40.00),(9,29,'Exposição de produtos artesanais feitos com ingredientes naturais e orgânicos. Conheça o trabalho de artesãos locais e leve para casa produtos únicos.','https://exemplo.com/expo-artesanal',0,'Expo Artesanal Orgânica','feiras.png','aprovado_pago',NULL,'2025-10-05 23:10:08','2025-10-03 23:10:08','2025-10-18','10:00:00','Centro de Convenções - Sorocaba, SP','2025-10-06 23:10:08','2025-11-05 23:10:08',30,300.00),(10,27,'Palestra sobre agricultura regenerativa e seus benefícios para o meio ambiente. Com especialistas renomados na área.','https://exemplo.com/palestra-regenerativa',15,'Palestra: Agricultura Regenerativa','feiras.png','aprovado_pago',NULL,'2025-10-04 23:10:08','2025-10-02 23:10:08','2025-10-24','19:30:00','Auditório Municipal - Jundiaí, SP','2025-10-06 23:10:08','2025-11-05 23:10:08',30,300.00),(11,28,'Encontro de produtores rurais para troca de experiências, networking e discussão sobre inovações no campo.','https://exemplo.com/encontro-produtores',20,'Encontro de Produtores Rurais','feiras.png','aprovado_pago',NULL,'2025-10-05 23:10:08','2025-10-04 23:10:08','2025-10-28','08:30:00','Sindicato Rural - Araraquara, SP','2025-10-06 23:10:08','2025-11-05 23:10:08',30,300.00),(12,29,'Oficina prática de compostagem doméstica e aproveitamento de resíduos orgânicos. Aprenda a fazer adubo em casa.','https://exemplo.com/oficina-compostagem',30,'Oficina de Compostagem Doméstica','feiras.png','aprovado_pago',NULL,'2025-10-03 23:10:08','2025-10-01 23:10:08','2025-10-14','15:00:00','Parque Ecológico - Bauru, SP','2025-10-06 23:10:08','2025-11-05 23:10:08',30,300.00),(13,27,'Degustação de vinhos orgânicos e biodinâmicos produzidos em vinícolas sustentáveis da região.','https://exemplo.com/degustacao-vinhos',80,'Degustação de Vinhos Orgânicos','feiras.png','aprovado_pago',NULL,'2025-10-05 23:10:08','2025-10-04 23:10:08','2025-11-10','17:00:00','Wine Bar Sustentável - São Roque, SP','2025-10-06 23:10:08','2025-11-05 23:10:08',30,300.00),(14,28,'Seminário sobre tecnologias sustentáveis na agricultura, incluindo energia solar, irrigação inteligente e automação.','https://exemplo.com/seminario-tecnologia',50,'Seminário: Tecnologia Sustentável','feiras.png','aprovado_pago',NULL,'2025-10-04 23:10:08','2025-10-02 23:10:08','2025-11-03','13:00:00','Centro de Tecnologia - Campinas, SP','2025-10-06 23:10:08','2025-11-05 23:10:08',30,300.00),(15,29,'Feira noturna com food trucks especializados em comida orgânica, música ao vivo e ambiente familiar.','https://exemplo.com/feira-noturna',0,'Feira Noturna Orgânica','feiras.png','aprovado_pago',NULL,'2025-10-05 23:10:08','2025-10-03 23:10:08','2025-10-20','18:00:00','Praça da Alimentação - Indaiatuba, SP','2025-10-06 23:10:08','2025-11-05 23:10:08',30,300.00),(16,28,'efyureguresfresgefyureguresfresgefyureguresfresg','http://localhost:3000/eventos',10,'Testetizinho de imagem','evento-1760011974717-88503222.jpg','aprovado_pendente_pagamento',NULL,'2025-10-09 09:44:23','2025-10-09 09:12:54','2026-01-24','09:00:00','efyureguresfresg',NULL,NULL,2,20.00),(18,28,'loren inpsun','http://localhost:3000/eventos',0,'Dia da laranja','evento-1760015667816-48432967.jpg','aprovado_pago',NULL,'2025-10-09 10:14:45','2025-10-09 10:14:27','2026-01-24','09:07:00','Av. Paulista','2025-10-06 22:58:32','2025-10-16 22:58:32',1,10.00);
/*!40000 ALTER TABLE `Eventos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favoritoseventos`
--

DROP TABLE IF EXISTS `Favoritoseventos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Favoritoseventos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuarioId` int NOT NULL,
  `eventoId` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  UNIQUE KEY `unique_fav` (`usuarioId`,`eventoId`),
  KEY `eventoId` (`eventoId`),
  CONSTRAINT `favoritoseventos_ibfk_1` FOREIGN KEY (`usuarioId`) REFERENCES `Usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `favoritoseventos_ibfk_2` FOREIGN KEY (`eventoId`) REFERENCES `Eventos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favoritoseventos`
--

LOCK TABLES `Favoritoseventos` WRITE;
/*!40000 ALTER TABLE `Favoritoseventos` DISABLE KEYS */;
INSERT INTO `Favoritoseventos` VALUES (1,30,9,'2025-10-14 11:53:21'),(2,30,18,'2025-10-14 11:56:41'),(3,30,11,'2025-10-14 11:56:45'),(4,30,15,'2025-10-14 11:58:58'),(5,30,13,'2025-10-14 11:58:59'),(6,28,9,'2025-10-14 11:59:34'),(7,28,11,'2025-10-14 11:59:35'),(8,28,4,'2025-10-14 12:01:45');
/*!40000 ALTER TABLE `Favoritoseventos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `logradouro`
--

DROP TABLE IF EXISTS `Logradouro`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Logradouro` (
  `id` int NOT NULL AUTO_INCREMENT,
  `Numero` varchar(255) NOT NULL,
  `CEP` varchar(8) NOT NULL,
  `Complemento` varchar(255) NOT NULL,
  `UsuarioId` int DEFAULT NULL,
  `NomeDestinatario` varchar(255) DEFAULT NULL,
  `CelularDestinatario` varchar(20) DEFAULT NULL,
  `is_principal` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  KEY `FK_Logradouro_Usuarios` (`UsuarioId`),
  CONSTRAINT `FK_Logradouro_Usuarios` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=57 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `logradouro`
--

LOCK TABLES `Logradouro` WRITE;
/*!40000 ALTER TABLE `Logradouro` DISABLE KEYS */;
INSERT INTO `Logradouro` VALUES (7,'aaaaaaa','06414007','12',8,'Betinho','(66) 66666-7773',0),(8,'aaaaaaa','06414007','13',8,'Amanda','(66) 66666-7772',0),(9,'aaaaaaa','06414007','14',8,'Marcio','(66) 66666-7774',0),(10,'aaaaaaa','06414007','15',12,'biriri','(66) 66666-7775',0),(11,'aaaaaaa','06414007','16',12,'juliete','(66) 66666-7778',0),(12,'aaaaaaa','06414007','17',12,'Rommanel','(66) 66666-7770',0),(13,'222','06414007','testetesteteste',8,'teste','(48) 37863-5763',0),(14,'999','06414007','xique xique bahia',13,'Amanda Legal','(54) 54545-4545',0),(29,'999','06310180','17B',19,'AgroBox Consumidor 3','(18) 87767-5645',1),(43,'999','06310180','17B',19,'AgroBox Consumidor 4','(18) 87767-5645',0),(44,'999','06414007','174B',30,'endereçooo','(38) 74872-4836',1),(52,'999','06414007','aaa',30,'aaaa','(84) 74873-8438',0),(53,'999','06414007','aaa',30,'aaaa','(84) 74873-8438',0),(54,'123','06414007','175B',34,NULL,NULL,0),(55,'123','06414007','62716',38,NULL,NULL,0),(56,'2131','06414007','23123',40,NULL,NULL,0);
/*!40000 ALTER TABLE `Logradouro` ENABLE KEYS */;
UNLOCK TABLES;



DROP TABLE IF EXISTS `Notificacoes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Notificacoes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuario_id` int NOT NULL,
  `tipo` enum('pedido','venda','evento','sistema','promocao') NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `mensagem` text NOT NULL,
  `referencia_id` int DEFAULT NULL,
  `referencia_tipo` varchar(50) DEFAULT NULL,
  `lida` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  KEY `usuario_id` (`usuario_id`),
  CONSTRAINT `notificacoes_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `Usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `notificacoes_ibfk_2` FOREIGN KEY (`usuario_id`) REFERENCES `Usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notificacoes`
--

LOCK TABLES `Notificacoes` WRITE;
/*!40000 ALTER TABLE `Notificacoes` DISABLE KEYS */;
INSERT INTO `Notificacoes` VALUES (13,28,'sistema','Bem-vindo ao AgroBox!','Obrigado por se cadastrar em nossa plataforma.',NULL,NULL,1,'2025-10-08 01:44:44'),(14,30,'sistema','Bem-vindo ao AgroBox!','Obrigado por se cadastrar em nossa plataforma.',NULL,NULL,1,'2025-10-10 01:44:44'),(15,28,'venda','Novo Pedido','Novo pedido #001 recebido!',1,'pedido',0,'2025-10-14 23:46:49'),(16,28,'venda','Pagamento Recebido','Pagamento do cliente João Silva efetuado.',1,'pedido',0,'2025-10-15 00:46:49'),(17,28,'venda','Pedido Preparado','Pedido #001 marcado como preparado.',1,'pedido',1,'2025-10-12 01:46:49'),(18,28,'venda','Pedido Entregue','Pedido #002 foi entregue ao cliente.',2,'pedido',1,'2025-10-13 01:46:49'),(19,30,'pedido','Pedido Realizado','Seu pedido #001 foi realizado com sucesso!',1,'pedido',0,'2025-10-15 00:46:53'),(20,30,'pedido','Pagamento Confirmado','Pagamento do produto \"Maçã Orgânica\" foi confirmado.',1,'pedido',0,'2025-10-15 01:16:53'),(21,30,'pedido','Pedido em Transporte','Seu pedido #001 está em transporte.',1,'pedido',1,'2025-10-13 01:46:53'),(22,30,'pedido','Pedido Entregue','Seu pedido #002 foi entregue com sucesso!',2,'pedido',1,'2025-10-14 01:46:53');
/*!40000 ALTER TABLE `Notificacoes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pedido_itens`
--

DROP TABLE IF EXISTS `Pedido_itens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Pedido_itens` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pedido_id` int DEFAULT NULL,
  `produto_id` int DEFAULT NULL,
  `vendedor_id` int DEFAULT NULL,
  `quantidade` int DEFAULT NULL,
  `valor_unitario` decimal(10,2) DEFAULT NULL,
  `valor_total` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `pedido_id` (`pedido_id`),
  KEY `produto_id` (`produto_id`),
  KEY `vendedor_id` (`vendedor_id`),
  CONSTRAINT `pedido_itens_ibfk_1` FOREIGN KEY (`pedido_id`) REFERENCES `Pedidos` (`id`),
  CONSTRAINT `pedido_itens_ibfk_2` FOREIGN KEY (`produto_id`) REFERENCES `Produtos` (`id`),
  CONSTRAINT `pedido_itens_ibfk_3` FOREIGN KEY (`vendedor_id`) REFERENCES `Vendedores` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pedido_itens`
--

LOCK TABLES `Pedido_itens` WRITE;
/*!40000 ALTER TABLE `Pedido_itens` DISABLE KEYS */;
INSERT INTO `Pedido_itens` VALUES (1,1,12,10,3,4.20,12.60),(2,1,13,10,1,3.80,3.80),(3,2,12,10,3,4.20,12.60),(4,2,13,10,1,3.80,3.80),(5,3,12,10,3,4.20,12.60),(6,3,13,10,1,3.80,3.80),(7,4,12,10,3,4.20,12.60),(8,4,13,10,1,3.80,3.80);
/*!40000 ALTER TABLE `Pedido_itens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pedidos`
--

DROP TABLE IF EXISTS `Pedidos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Pedidos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `cliente_id` int DEFAULT NULL,
  `logradouroid` int DEFAULT NULL,
  `valor_total` decimal(10,2) DEFAULT NULL,
  `status_id` int DEFAULT NULL,
  `data_pedido` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `cliente_id` (`cliente_id`),
  KEY `endereco_id` (`logradouroid`),
  KEY `status_id` (`status_id`),
  CONSTRAINT `pedidos_ibfk_1` FOREIGN KEY (`cliente_id`) REFERENCES `Usuarios` (`id`),
  CONSTRAINT `pedidos_ibfk_2` FOREIGN KEY (`logradouroid`) REFERENCES `Logradouro` (`id`),
  CONSTRAINT `pedidos_ibfk_3` FOREIGN KEY (`status_id`) REFERENCES `Status` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pedidos`
--

LOCK TABLES `Pedidos` WRITE;
/*!40000 ALTER TABLE `Pedidos` DISABLE KEYS */;
INSERT INTO `Pedidos` VALUES (1,19,NULL,16.40,8,'2025-09-13 15:47:06'),(2,19,NULL,16.40,7,'2025-09-13 15:47:28'),(3,19,NULL,16.40,9,'2025-09-13 15:47:31'),(4,19,NULL,16.40,6,'2025-09-13 15:47:40');
/*!40000 ALTER TABLE `Pedidos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `perfil`
--

DROP TABLE IF EXISTS `Perfil`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Perfil` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ImgPerfil` blob,
  `UsuarioId` int NOT NULL,
  `Descricao` text,
  `NomeUsuario` varchar(50) DEFAULT NULL,
  `ImgPathPerfil` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  KEY `UsuarioId` (`UsuarioId`),
  CONSTRAINT `Perfil_ibfk_1` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `perfil`
--

LOCK TABLES `Perfil` WRITE;
/*!40000 ALTER TABLE `Perfil` DISABLE KEYS */;
INSERT INTO `Perfil` VALUES (1,NULL,14,'          aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\r\n        ','Camilex das Verdes','fotoPerfil-1754078554990.png'),(2,NULL,13,'oiee isso é um teste =)','Amandinha','fotoPerfil-1754079768157.png'),(3,NULL,30,'','Amanda',NULL),(4,NULL,28,'','Mariana Santos',NULL);
/*!40000 ALTER TABLE `Perfil` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Planosconsumidores`
--

DROP TABLE IF EXISTS `Planosconsumidores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
--
-- Table structure for table `produtos`
--

DROP TABLE IF EXISTS `Produtos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Produtos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `VendedorId` int NOT NULL,
  `DescricaoProduto` varchar(255) NOT NULL,
  `NomeProduto` varchar(255) NOT NULL,
  `Valor` decimal(10,2) DEFAULT NULL,
  `CategoriaId` int NOT NULL,
  `ImgProduto` blob,
  `ImgPath` varchar(255) DEFAULT NULL,
  `Quantidade` int NOT NULL DEFAULT '0',
  `Peso` VARCHAR(50) DEFAULT NULL,
  `DataCadastro` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `Ativo` tinyint(1) DEFAULT '1',
  `DestaqueManual` tinyint(1) DEFAULT '0',
  `DestaquePlano` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  KEY `VendedorId` (`VendedorId`),
  KEY `CategoriaId` (`CategoriaId`),
  CONSTRAINT `Produtos_ibfk_1` FOREIGN KEY (`VendedorId`) REFERENCES `Vendedores` (`id`),
  CONSTRAINT `Produtos_ibfk_2` FOREIGN KEY (`CategoriaId`) REFERENCES `Categorias` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `produtos`
--

LOCK TABLES `Produtos` WRITE;
/*!40000 ALTER TABLE `Produtos` DISABLE KEYS */;
INSERT INTO `Produtos` VALUES (1,9,'Batata fresca colhida diariamente','Batata',5.90,3,NULL,'batata.png',100,'2025-09-02 15:21:44',1,0,0),(2,9,'Cenoura orgânica cultivada sem agrotóxicos','Cenoura',4.50,3,NULL,'cenoura.png',80,'2025-09-02 15:21:44',1,0,0),(3,9,'Beterraba fresca e saborosa','Beterraba',6.20,3,NULL,'beterraba.png',60,'2025-09-02 15:21:44',1,0,0),(4,9,'Alface crespa fresquinha','Alface',2.50,2,NULL,'alface.png',70,'2025-09-02 15:21:44',1,0,0),(5,9,'Couve orgânica para sucos e refogados','Couve',3.20,2,NULL,'couve.png',50,'2025-09-02 15:21:44',1,0,0),(6,9,'Brócolis fresco e nutritivo','Brócolis',4.80,2,NULL,'brocolis.png',40,'2025-09-02 15:21:44',1,0,0),(7,9,'Alho selecionado','Alho',3.50,3,NULL,'alho.png',30,'2025-09-02 15:21:44',1,0,0),(8,9,'Salsa fresca para temperos','Salsa',1.90,7,NULL,'salsa.png',200,'2025-09-02 15:21:44',1,0,0),(9,9,'Hortelã aromática','Hortelã',2.20,7,NULL,'hortela.png',150,'2025-09-02 15:21:44',1,0,0),(10,9,'Manjericão fresco','Manjericão',2.80,7,NULL,'manjericao.png',100,'2025-09-02 15:21:44',1,0,0),(11,10,'Maçã verde importada','Maçã Verde',8.90,1,NULL,'maça-verde.png',150,'2025-09-02 15:21:44',1,0,1),(12,10,'Banana prata nanica','Banana',4.20,1,NULL,'banana.png',200,'2025-09-02 15:21:44',1,0,1),(13,10,'Laranja pera suculenta','Laranja',3.80,1,NULL,'laranja.png',180,'2025-09-02 15:21:44',1,0,1),(14,10,'Mamão papaia maduro','Mamão',6.50,1,NULL,'mamao.png',70,'2025-09-02 15:21:44',1,0,1),(15,10,'Limão taiti fresco','Limão',2.90,1,NULL,'limão.png',120,'2025-09-02 15:21:44',1,0,1),(16,10,'Abacate hass premium','Abacate',7.80,1,NULL,'abacate.png',60,'2025-09-02 15:21:44',1,0,1),(17,10,'Manga palmer de qualidade','Manga',5.90,1,NULL,'manga.png',90,'2025-09-02 15:21:44',1,0,1),(18,10,'Morango orgânico','Morango',9.50,1,NULL,'morango.png',40,'2025-09-02 15:21:44',1,0,1),(19,10,'Aveia em flocos finos','Aveia',5.90,5,NULL,'aveia.png',120,'2025-09-02 15:21:44',0,0,1),(20,10,'Milho verde selecionado','Milho',3.50,4,NULL,'milho.png',180,'2025-09-02 15:21:44',1,0,1),(21,11,'Abacaxi doce e suculento','Abacaxi',10.90,1,NULL,'abacaxi.png',50,'2025-09-02 15:21:44',1,0,1),(22,11,'Açaí puro premium','Açaí',15.90,1,NULL,'açai.png',30,'2025-09-02 15:21:44',1,0,1),(23,11,'Goiaba vermelha madura','Goiaba',6.80,1,NULL,'goiaba.png',80,'2025-09-02 15:21:44',1,0,1),(24,11,'Maracujá azedo para sucos','Maracujá',7.50,1,NULL,'maracuja.png',60,'2025-09-02 15:21:44',1,0,1),(25,11,'Melancia sem semente','Melancia',12.90,1,NULL,'melancia.png',25,'2025-09-02 15:21:44',1,0,1),(26,11,'Melão amarelo','Melão',9.80,1,NULL,'melao-sapo.png',35,'2025-09-02 15:21:44',1,0,1),(27,11,'Pera williams importada','Pera',8.40,1,NULL,'pera.png',70,'2025-09-02 15:21:44',1,0,1),(28,11,'Kiwi verde fresco','Kiwi',11.90,1,NULL,'kiwl.png',45,'2025-09-02 15:21:44',1,0,1),(29,11,'Batata doce roxa','Batata Doce',5.20,8,NULL,'batata-doce.png',100,'2025-09-02 15:21:44',1,0,1),(30,11,'Mandioca de qualidade','Mandioca',4.90,8,NULL,'madioca.png',90,'2025-09-02 15:21:44',1,0,1),(31,10,'dfiejfoiew','Amora',100.00,1,NULL,'produto-1759801533115-267923586.jpg',50,'2025-09-27 02:25:28',1,0,0),(32,10,'awjefkijreheaouhfouaw','gdehfcuiejapfja',1.00,5,NULL,'produto-1759801513629-167363037.jpg',50,'2025-10-01 16:43:49',0,0,0);
/*!40000 ALTER TABLE `Produtos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `produtosdestaque`
--

DROP TABLE IF EXISTS `Produtosdestaque`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Produtosdestaque` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ProdutoId` int DEFAULT NULL,
  `VendedorId` int DEFAULT NULL,
  `DataInicio` date NOT NULL,
  `DataExpiracao` date NOT NULL,
  `ValorPago` decimal(10,2) DEFAULT NULL,
  `Ativo` tinyint(1) DEFAULT '1',
  `DataCriacao` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ProdutoId` (`ProdutoId`),
  KEY `VendedorId` (`VendedorId`),
  CONSTRAINT `produtosdestaque_ibfk_1` FOREIGN KEY (`ProdutoId`) REFERENCES `Produtos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `produtosdestaque_ibfk_2` FOREIGN KEY (`VendedorId`) REFERENCES `Vendedores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `produtosdestaque`
--

LOCK TABLES `Produtosdestaque` WRITE;
/*!40000 ALTER TABLE `Produtosdestaque` DISABLE KEYS */;
INSERT INTO `Produtosdestaque` VALUES (1,1,9,'2025-09-02','2025-10-02',9.90,1,'2025-09-02 15:21:45'),(2,5,9,'2025-09-02','2025-09-17',9.90,1,'2025-09-02 15:21:45');
/*!40000 ALTER TABLE `Produtosdestaque` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `redessociais`
--

DROP TABLE IF EXISTS `Redessociais`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Redessociais` (
  `id` int NOT NULL AUTO_INCREMENT,
  `NomeRedeSocial` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `redessociais`
--

LOCK TABLES `Redessociais` WRITE;
/*!40000 ALTER TABLE `Redessociais` DISABLE KEYS */;
/*!40000 ALTER TABLE `Redessociais` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `status`
--

DROP TABLE IF EXISTS `Status`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Status` (
  `id` int NOT NULL AUTO_INCREMENT,
  `TituloStatus` enum('A pagar','Em andamento','Finalizado','Cancelado','Pedido Realizado','Pagamento Confirmado','Em transporte','Pedido Entregue','Preparado') DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `status`
--

LOCK TABLES `Status` WRITE;
/*!40000 ALTER TABLE `Status` DISABLE KEYS */;
INSERT INTO `Status` VALUES (1,'A pagar'),(2,'Em andamento'),(3,'Finalizado'),(4,'Cancelado'),(5,'Pedido Realizado'),(6,'Pagamento Confirmado'),(7,'Em transporte'),(8,'Pedido Entregue'),(9,'Preparado');
/*!40000 ALTER TABLE `Status` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `Usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `Celular` varchar(20) DEFAULT NULL,
  `Email` char(35) NOT NULL,
  `NomeCompleto` varchar(80) NOT NULL,
  `DataNascimento` date NOT NULL,
  `Senha` varchar(100) DEFAULT NULL,
  `EmailVerificado` tinyint(1) NOT NULL DEFAULT '0',
  `DataCadastro` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `Ativo` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  UNIQUE KEY `Email` (`Email`),
  UNIQUE KEY `Celular` (`Celular`)
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `Usuarios` WRITE;
/*!40000 ALTER TABLE `Usuarios` DISABLE KEYS */;
INSERT INTO `Usuarios` VALUES (4,NULL,'amanda.novais@batata.com','AMANDA NOOB DA SILVA','2007-01-24','$2b$10$oznZjQh2/FduCG.blILygOPLH43ZSt.BnVMX9D2z3o2BdvmDTxpP.',0,'2025-09-26 22:53:45',1),(6,NULL,'camila@gmail.com','Camila Consumidora','2002-01-04','$2b$10$JKAXeKkhcjVMg2vZcTNjj.qmfZUn4r28lhNOpVZKLHcnc0JmYmj9C',0,'2025-09-26 22:53:45',1),(7,NULL,'Julia@gmail.com','Amanda Novais','1998-03-05','$2b$10$JW8zLBlfeUdsikuGYCkR/Ot1Vs7iMiqMCmCs4IfXJiAF1EgWmjbz6',0,'2025-09-26 22:53:45',1),(8,'(66) 66666-7777','joaovendedor1@gmail.com','Amanda Novais Oliveira','2005-01-24','$2b$10$xCFEOcrOxmcmedQ/mcmJz.glGW5vdKzzFVQ6tpklTQ6/.fErb4kVm',0,'2025-09-26 22:53:45',1),(9,'(18) 18181-8181','joaovendedor3@gmail.com','Amanda Novais Cunha','2000-01-18','$2b$10$BbtOMPpWyGVbcDJMttw6aOsnY8BXCKAj/SrviQp4RSbZpp42VVhIS',0,'2025-09-26 22:53:45',1),(10,NULL,'nathan@gmail.com','nathan antonio','2007-01-11','$2b$10$kJ3scf0JLNWV.aCrEIHXvO2ACkW0QIp4n0yRAxnj/0zeEjrSWllS6',0,'2025-09-26 22:53:45',1),(11,NULL,'kawan272845@gmail.com','Kawan Barreto','2002-08-28','$2b$10$iMxtF96HxRpIwsrMenmzpOaO.SA/LDiaAzZey7DtS6fy8c/bheOVy',0,'2025-09-26 22:53:45',1),(12,NULL,'edmir@gmail.com','Edmir Souza','2004-11-12','$2b$10$Rc.yPp3uketRjgj8cpV3xu.QQv4NSVu0D.pos8mEIMES4DH7A15Oa',0,'2025-09-26 22:53:45',1),(13,'(00) 00000-0000','Amandinha@gmail.com','Amandinha Novais Cunha','0003-02-02','$2b$10$LQkbGBq2k3rZ8gqucqNFqOcAlti9wKOHdt54ebCqVDY6bXAD.UIBW',0,'2025-09-26 22:53:45',1),(14,'(44) 44444-4444','Camilex@gmail.com','Camila Silva Brito','2001-01-01','$2b$10$O/2RhkEdRr0T5GmPUyYJduu2fQsGvvL54F4bhlwd51ixPMuaVZiNq',0,'2025-09-26 22:53:45',1),(15,NULL,'joaomanoel@gmail.com','João Manoel Figueiredo','2000-07-23','$2b$10$QtOMM1OWCtUeKmthMZzkGeJhNmahOViVfXCcQ60CAeEVTE5nRC9pW',0,'2025-09-26 22:53:45',1),(16,NULL,'kaiquebonfim@gmail.com','Kaique Bonfim da Silva','1762-04-29','$2b$10$CUTRsHDhuESfZpPhUeLu2ehUIWCpfwW/OLQbQEFiwo6CHoaMTvYJ.',0,'2025-09-26 22:53:45',1),(17,NULL,'omio@gmail.com','Portuga mio','1999-12-27','$2b$10$Q/zyHuckzzrMR4D5rsF0Yum9SH.lEOjzkH5xbxjKvTZY/1vS6oz.6',0,'2025-09-26 22:53:45',1),(18,NULL,'portugaV@gmail.com','Portuga Vendedor','2006-01-31','$2b$10$ZRd.7bwXb6Z1svU5L11rxekHtHHQrrqt.CvdFoCh0nImXsHPtNN3u',0,'2025-09-26 22:53:45',1),(19,NULL,'agroboxfieb@gmail.com','Agro Box','2007-01-01','$2b$10$pz6zWThurUe8NqTuekPYGugJ7xVVoT87R5O2A1PFdWR00DL6TUdu2',1,'2025-09-26 22:53:45',1),(20,NULL,'juliano@gmail.com','Juliano Mariano','2007-01-01','$2b$10$nHJ2JkM9BDDROjEfz3Dc1eAQR8WNsxYqAOcGVgqLIg8TSP.sDt8qK',0,'2025-09-26 22:53:45',1),(21,NULL,'fernanda@gmail.com','Fernanda Julia','2007-01-24','$2b$10$Sa0nVROTE5QBtpq6nxZL1etGXLy4Ya/XYSINvEomqAT9sf0YIe/Pq',0,'2025-09-26 22:53:45',1),(22,NULL,'verificar@gmail.com','Teste verificar','2007-02-24','$2b$10$78/MVDREvMZdoNGsdWT1t.9C4VB7Xc26EXeG0AW76iAAV5YMe2R6y',0,'2025-09-26 22:53:45',1),(23,NULL,'caio.aquino.santana@gmail.com','Caio Aquino','2000-01-24','$2b$10$h3xjiY7AuEwqKj8uWqXq/OwH5zlZ2HGo9VB8YOa529MpIhPnIYBz2',0,'2025-09-26 22:53:45',1),(24,NULL,'ldarkrai.boss@gmail.com','Dan Dan','2000-01-24','$2b$10$C/Uqps97Vy0nq.zOBdO9reJHw6pqStggWe.dituiNud4bDm6hK6xm',0,'2025-09-26 22:53:45',1),(25,NULL,'conceicaocom362@gmail.com','Conceição Novais','1979-12-27','$2b$10$T/1GX7ZswFi1JZd/wNxPgeLcE3hpsM2qK4AOY4EuirF0Wtqvv0ccu',1,'2025-09-26 22:53:45',1),(26,NULL,'cc03235@gmail.com','Conceicao Com','2000-01-24','$2b$10$ynoQJGtvJwAvHic0g1ocCOJgB0bjd9q18qJ.GhdRroCHK.ItGm.t2',1,'2025-09-26 22:53:45',1),(27,'(11) 96576-5213','joao.silva@email.com','Jão Silva Santos','1985-03-15','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',1,'2025-09-26 22:53:45',1),(28,'11999990002','maria.santos@email.com','Maria Santos','1990-07-22','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',1,'2025-09-26 22:53:45',1),(29,'11999990003','carlos.oliveira@email.com','Carlos Oliveira','1982-11-30','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',1,'2025-09-26 22:53:45',1),(30,NULL,'amanda.novais2401@gmail.com','Amanda Novaiss','2000-01-24','$2b$10$tHMbkZQ2Hyg0ZkkFlA89yusacFTQVf.uFkhca4A1M3G6KZdz3HGm6',1,'2025-09-26 22:53:45',1),(31,NULL,'juliabarros@email.com','Julia Barros','0007-01-24','$2b$10$ML.fQBjYzE0JuoYHFA7DVOglu8cPMq3lItWRN.rbPzBtQJLQwelNC',0,'2025-09-27 22:52:17',1),(32,NULL,'endereco.teste@email.com','endereco teste','2007-01-24','$2b$10$YvrPmtQ1e06HBVagousVgO9MUdk8Mz7ABolNh6yuiPy3QK0GEMv2G',0,'2025-10-03 02:37:15',1),(33,NULL,'testetesteteste@gmail.com','endereco teste','2007-01-24','$2b$10$y3dF3h5MSaz6wfX75IpxS.SQ2iEh6nJUoKunX1kKSre4fTdvQbcYq',0,'2025-10-03 02:38:00',1),(34,NULL,'testizinhos@email.com','Testizinho bbs','2007-01-24','$2b$10$I4KlcCe2bLQp3Xnqz3Ghe.osqw3FFI9KmMzNkiZ5CgAsDeaRpYAfO',0,'2025-10-04 00:53:40',1),(35,NULL,'amandinha.teste@email.com','Amandinha testeeee','2007-01-24','$2b$10$wbi90BapRnuifHZBfdIFMu5qA1xWnjuWdlUUSpJufRv7vSqAZRZvy',0,'2025-10-04 00:56:23',1),(36,NULL,'amandinha.teste111@email.com','Amandinha testeeee','2007-01-24','$2b$10$5XkNK5WhFls8nYvbJ3bAD.jJfImVpUQZxEJJu031ZBLyKWzfCfcx2',0,'2025-10-04 00:57:08',1),(37,NULL,'maria.santos1234567@email.com','Amanda Novais','2007-01-24','$2b$10$kfHOeycfiSURjxUjtKXusu1/F4hoD8sE1narytGofeyJ5JNZsZD9C',0,'2025-10-04 01:55:23',1),(38,NULL,'maria.santos00000@email.com','AManda Novais','2007-01-24','$2b$10$gop.F4cB7bpLP7Uau4g8/OITGkpPvdWdvWIZYISIqyOYL05qNv/gi',0,'2025-10-04 02:14:08',1),(39,NULL,'maria.santo111111111111s@email.com','Amanda Novais','2007-01-24','$2b$10$pH4Soopc4h/2ilAN4KYz1O4BD1.Xfit2ynUgDOQBAt3C2QvhHFTMy',0,'2025-10-04 02:59:30',1),(40,NULL,'maria.santoNovaiss@email.com','Amanda Novais','2007-01-24','$2b$10$t5nLujokIow7A75k72RAr.7/F8Vj22Khg37Lu3Xyrzu1OaSXrr7ye',0,'2025-10-04 04:05:04',1);
/*!40000 ALTER TABLE `Usuarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendedores`
--

DROP TABLE IF EXISTS `Vendedores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Vendedores` (
  `id` int NOT NULL AUTO_INCREMENT,
  `UsuarioId` int NOT NULL,
  `CNPJ` char(18) NOT NULL,
  `LicençasDocumentos` blob,
  `RazaoSocial` varchar(255) DEFAULT NULL,
  `NomeFantasia` varchar(80) DEFAULT NULL,
  `RedeSociaisId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  UNIQUE KEY `UsuarioId` (`UsuarioId`),
  UNIQUE KEY `CNPJ` (`CNPJ`),
  KEY `RedeSociaisId` (`RedeSociaisId`),
  CONSTRAINT `Vendedores_ibfk_1` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuarios` (`id`),
  CONSTRAINT `Vendedores_ibfk_2` FOREIGN KEY (`RedeSociaisId`) REFERENCES `Redessociais` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendedores`
--

LOCK TABLES `Vendedores` WRITE;
/*!40000 ALTER TABLE `Vendedores` DISABLE KEYS */;
INSERT INTO `Vendedores` VALUES (2,9,'18.181.818/1818-18',NULL,NULL,NULL,NULL),(3,14,'44.444.444/4444-44',NULL,NULL,NULL,NULL),(4,18,'87.384.683/4235-72',NULL,NULL,NULL,NULL),(5,23,'89.987.348/7877-77',NULL,NULL,NULL,NULL),(6,24,'00.003.888/3838-33',NULL,NULL,NULL,NULL),(7,25,'52.995.555/5555-55',NULL,NULL,NULL,NULL),(8,26,'88.227.762/5555-77',NULL,NULL,NULL,NULL),(9,27,'43.434.343/4343-43',NULL,'João Silva Agro Ltda','Fazenda do João',NULL),(10,28,'98.765.432/0001-10',NULL,'Maria Santos Agricultura ME','Sítio da Maria',NULL),(11,29,'11.223.344/0001-55',NULL,'Carlos Oliveira Produtos Rurais','Agro Carlos',NULL),(12,32,'45.678.863/6399-99',NULL,NULL,NULL,NULL),(13,33,'22.211.112/2121-21',NULL,NULL,NULL,NULL),(14,34,'36.543.231/1111-11',NULL,NULL,NULL,NULL),(15,38,'67.887.654/0000-00',NULL,NULL,NULL,NULL),(16,39,'56.666.666/6666-66',NULL,NULL,NULL,NULL),(17,40,'12.345.679/6430-00',NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `Vendedores` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-10-15  9:17:00


CREATE DATABASE railway;
USE railway;

-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: agrobox
-- ------------------------------------------------------
-- Server version	8.0.42

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `admin`
--

DROP TABLE IF EXISTS `Admin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Admin` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `senha` varchar(255) NOT NULL,
  `nome` varchar(100) NOT NULL,
  `ativo` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin`
--

LOCK TABLES `Admin` WRITE;
/*!40000 ALTER TABLE `Admin` DISABLE KEYS */;
INSERT INTO `Admin` VALUES (1,'admin@agrobox.com','$2b$10$zHDbPlqyrfqVu4Uj7HZpY.9qJJ.LrEwgFf618JtxEFE66tuQGWRhy','Administrador',1,'2025-10-14 13:50:30');
/*!40000 ALTER TABLE `Admin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `avaliacoes`
--

DROP TABLE IF EXISTS `Avaliacoes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Avaliacoes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ClienteId` int NOT NULL,
  `ProdutoId` int NOT NULL,
  `VendedorId` int DEFAULT NULL,
  `Nota` int NOT NULL,
  `Comentario` varchar(255) DEFAULT NULL,
  `DataAvaliacao` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  KEY `ProdutoId` (`ProdutoId`),
  KEY `ClienteId` (`ClienteId`),
  KEY `VendedorId` (`VendedorId`),
  CONSTRAINT `Avaliacaoes_ibfk_1` FOREIGN KEY (`ProdutoId`) REFERENCES `Produtos` (`id`),
  CONSTRAINT `Avaliacaoes_ibfk_2` FOREIGN KEY (`ClienteId`) REFERENCES `Cliente` (`id`),
  CONSTRAINT `avaliacoes_ibfk_1` FOREIGN KEY (`VendedorId`) REFERENCES `Vendedores` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `avaliacoes`
--

LOCK TABLES `Avaliacoes` WRITE;
/*!40000 ALTER TABLE `Avaliacoes` DISABLE KEYS */;
INSERT INTO `Avaliacoes` VALUES (14,19,11,10,5,'Amei!','2025-10-14 09:43:48'),(15,19,11,10,4,'bom','2025-10-14 10:04:46');
/*!40000 ALTER TABLE `Avaliacoes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `avaliacoes_imagens`
--

DROP TABLE IF EXISTS `Avaliacoes_imagens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Avaliacoes_imagens` (
  `id` int NOT NULL AUTO_INCREMENT,
  `AvaliacaoId` int NOT NULL,
  `imgPath` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `AvaliacaoId` (`AvaliacaoId`),
  CONSTRAINT `Avaliacoes_imagens_ibfk_1` FOREIGN KEY (`AvaliacaoId`) REFERENCES `Avaliacoes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `avaliacoes_imagens`
--

LOCK TABLES `Avaliacoes_imagens` WRITE;
/*!40000 ALTER TABLE `Avaliacoes_imagens` DISABLE KEYS */;
/*!40000 ALTER TABLE `Avaliacoes_imagens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `carrinhos`
--

DROP TABLE IF EXISTS `Carrinhos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Carrinhos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `Produtosid` int NOT NULL,
  `ClienteId` int NOT NULL,
  `Quantidade` int NOT NULL,
  `ValorSubtotal` decimal(10,0) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  UNIQUE KEY `unique_produto_cliente` (`Produtosid`,`ClienteId`),
  KEY `Produtosid` (`Produtosid`),
  KEY `ClienteId` (`ClienteId`),
  CONSTRAINT `Carrinhos_ibfk_1` FOREIGN KEY (`Produtosid`) REFERENCES `Produtos` (`id`),
  CONSTRAINT `Carrinhos_ibfk_2` FOREIGN KEY (`ClienteId`) REFERENCES `Cliente` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=236 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `carrinhos`
--

LOCK TABLES `Carrinhos` WRITE;
/*!40000 ALTER TABLE `Carrinhos` DISABLE KEYS */;
INSERT INTO `Carrinhos` VALUES (4,12,15,1,4),(8,14,15,3,20),(9,13,15,4,15),(22,3,15,1,6);
/*!40000 ALTER TABLE `Carrinhos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categorias`
--

DROP TABLE IF EXISTS `Categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Categorias` (
  `id` int NOT NULL AUTO_INCREMENT,
  `TituloCategoria` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias`
--

LOCK TABLES `Categorias` WRITE;
/*!40000 ALTER TABLE `Categorias` DISABLE KEYS */;
INSERT INTO `Categorias` VALUES (1,'Frutas'),(2,'Verduras'),(3,'Legumes'),(4,'Grãos'),(5,'Cereais'),(6,'Laticínios'),(7,'Ervas'),(8,'Raízes');
/*!40000 ALTER TABLE `Categorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cliente`
--

DROP TABLE IF EXISTS `Cliente`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Cliente` (
  `id` int NOT NULL AUTO_INCREMENT,
  `UsuarioId` int NOT NULL,
  `CPF` char(14) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  UNIQUE KEY `CPF` (`CPF`),
  KEY `UsuarioId` (`UsuarioId`),
  CONSTRAINT `Cliente_ibfk_1` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cliente`
--

LOCK TABLES `Cliente` WRITE;
/*!40000 ALTER TABLE `Cliente` DISABLE KEYS */;
INSERT INTO `Cliente` VALUES (4,4,'545.387.998-07'),(5,6,'734.862.477-27'),(6,7,'682.819.627-29'),(7,8,'666.666.566-66'),(8,10,'539.149.148-74'),(9,11,'231.321.321-32'),(10,12,'064.140.088-88'),(11,13,'313.131.313-13'),(12,15,'899.148.560-04'),(13,16,'989.888.770-20'),(14,17,'398.987.389-87'),(15,19,'202.320.232-03'),(16,20,'096.767.676-76'),(17,21,'098.776.635-57'),(18,22,'103.846.028-88'),(19,30,'463.785.638-76'),(20,31,'667.676.763-78'),(21,35,'111.232.444-34'),(22,36,'111.232.422-22'),(23,37,'345.678.998-76');
/*!40000 ALTER TABLE `Cliente` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `denuncias`
--

DROP TABLE IF EXISTS `Denuncias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Denuncias` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tipo` enum('erro_sistema','comentario','produto','evento','usuario') NOT NULL,
  `id_item` int DEFAULT NULL,
  `usuario_denunciante` int NOT NULL,
  `motivo` text,
  `status` enum('pendente','resolvido') DEFAULT 'pendente',
  `data_denuncia` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `anotacao_admin` text,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  KEY `usuario_denunciante` (`usuario_denunciante`),
  CONSTRAINT `denuncias_ibfk_1` FOREIGN KEY (`usuario_denunciante`) REFERENCES `Usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `denuncias`
--

LOCK TABLES `Denuncias` WRITE;
/*!40000 ALTER TABLE `Denuncias` DISABLE KEYS */;
INSERT INTO `Denuncias` VALUES (1,'comentario',12,30,'conteúdo ofensivo ','resolvido','2025-09-27 00:17:41','muito chatoo'),(2,'comentario',12,28,'violação de regras','pendente','2025-09-27 00:40:58',NULL);
/*!40000 ALTER TABLE `Denuncias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `eventos`
--

DROP TABLE IF EXISTS `Eventos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Eventos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `UsuarioId` int NOT NULL,
  `DescricaoEvento` varchar(255) NOT NULL,
  `LinkEvento` varchar(255) NOT NULL,
  `ValorEvento` decimal(10,0) DEFAULT NULL,
  `NomeEvento` varchar(255) DEFAULT NULL,
  `ImgPathEvento` varchar(255) DEFAULT NULL,
  `status` enum('pendente','aprovado_pendente_pagamento','aprovado_pago','rejeitado') DEFAULT 'pendente',
  `justificativa_rejeicao` text,
  `data_aprovacao` datetime DEFAULT NULL,
  `data_submissao` datetime DEFAULT CURRENT_TIMESTAMP,
  `data_evento` date DEFAULT NULL,
  `hora_evento` time DEFAULT NULL,
  `local` varchar(255) DEFAULT NULL,
  `data_inicio_anuncio` datetime DEFAULT NULL,
  `data_fim_anuncio` datetime DEFAULT NULL,
  `dias_anuncio` int NOT NULL DEFAULT '1',
  `valor_publicidade` decimal(10,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  KEY `UsuarioId` (`UsuarioId`),
  CONSTRAINT `Eventos_ibfk_2` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `eventos`
--

LOCK TABLES `Eventos` WRITE;
/*!40000 ALTER TABLE `Eventos` DISABLE KEYS */;
INSERT INTO `Eventos` VALUES (1,28,'rbvgbgfbfgbfb','http://localhost:3000/eventos',0,'efeferf','feiras.png','aprovado_pendente_pagamento',NULL,'2025-10-06 22:06:50','2025-10-06 22:06:06','2026-01-24','11:01:00','rfusrguyryu',NULL,NULL,7,70.00),(2,28,'rtgjuirththiug','http://localhost:3000/eventos',0,'evento 2','feiras.png','aprovado_pendente_pagamento',NULL,'2025-10-06 22:32:14','2025-10-06 22:31:52','2025-01-24','09:00:00','grtgtrgrt',NULL,NULL,1,10.00),(3,27,'Feira de produtos orgânicos com os melhores produtores da região. Venha conhecer alimentos frescos, saudáveis e sustentáveis direto do campo para sua mesa.','https://exemplo.com/feira-organicos',25,'Feira de Orgânicos do Campo','feiras.png','aprovado_pago',NULL,'2025-10-04 22:58:32','2025-10-01 22:58:32','2025-10-21','08:00:00','Praça Central - São Paulo, SP','2025-10-06 22:58:32','2025-11-05 22:58:32',30,300.00),(4,28,'Workshop prático sobre técnicas de cultivo sustentável, compostagem e manejo ecológico. Ideal para iniciantes e produtores experientes.','https://exemplo.com/workshop-cultivo',45,'Workshop de Cultivo Sustentável','feiras.png','aprovado_pago',NULL,'2025-10-05 22:58:32','2025-10-02 22:58:32','2025-10-26','14:00:00','Centro de Agricultura - Campinas, SP','2025-10-06 22:58:32','2025-11-05 22:58:32',30,300.00),(5,29,'Festival gastronômico com pratos preparados exclusivamente com ingredientes orgânicos e locais. Degustação, música e muito sabor!','https://exemplo.com/festival-gastronomico',35,'Festival Gastronômico Orgânico','feiras.png','aprovado_pago',NULL,'2025-10-03 22:58:32','2025-09-30 22:58:32','2025-10-31','18:00:00','Parque da Cidade - Ribeirão Preto, SP','2025-10-06 22:58:32','2025-11-05 22:58:32',30,300.00),(6,27,'Curso intensivo sobre agricultura familiar e técnicas de irrigação eficiente. Aprenda a otimizar sua produção com sustentabilidade.','https://exemplo.com/curso-agricultura',60,'Curso de Agricultura Familiar','feiras.png','aprovado_pago',NULL,'2025-10-05 22:58:32','2025-10-03 22:58:32','2025-11-05','09:00:00','Universidade Rural - Piracicaba, SP','2025-10-06 22:58:32','2025-11-05 22:58:32',30,300.00),(7,28,'Mercado de produtores locais com variedade de frutas, verduras, legumes e produtos artesanais. Apoie a agricultura local!','https://exemplo.com/mercado-produtores',0,'Mercado dos Produtores Locais','feiras.png','aprovado_pago',NULL,'2025-10-04 22:58:32','2025-10-02 22:58:32','2025-10-16','06:00:00','Mercado Municipal - Santos, SP','2025-10-06 22:58:32','2025-11-05 22:58:32',30,300.00),(8,28,'bgkjnbjgngfkbngjk','http://localhost:3000/eventos',1,'evento teste imagem','feiras.png','pendente',NULL,NULL,'2025-10-06 23:06:10','2027-01-24','03:03:00','frgr',NULL,NULL,4,40.00),(9,29,'Exposição de produtos artesanais feitos com ingredientes naturais e orgânicos. Conheça o trabalho de artesãos locais e leve para casa produtos únicos.','https://exemplo.com/expo-artesanal',0,'Expo Artesanal Orgânica','feiras.png','aprovado_pago',NULL,'2025-10-05 23:10:08','2025-10-03 23:10:08','2025-10-18','10:00:00','Centro de Convenções - Sorocaba, SP','2025-10-06 23:10:08','2025-11-05 23:10:08',30,300.00),(10,27,'Palestra sobre agricultura regenerativa e seus benefícios para o meio ambiente. Com especialistas renomados na área.','https://exemplo.com/palestra-regenerativa',15,'Palestra: Agricultura Regenerativa','feiras.png','aprovado_pago',NULL,'2025-10-04 23:10:08','2025-10-02 23:10:08','2025-10-24','19:30:00','Auditório Municipal - Jundiaí, SP','2025-10-06 23:10:08','2025-11-05 23:10:08',30,300.00),(11,28,'Encontro de produtores rurais para troca de experiências, networking e discussão sobre inovações no campo.','https://exemplo.com/encontro-produtores',20,'Encontro de Produtores Rurais','feiras.png','aprovado_pago',NULL,'2025-10-05 23:10:08','2025-10-04 23:10:08','2025-10-28','08:30:00','Sindicato Rural - Araraquara, SP','2025-10-06 23:10:08','2025-11-05 23:10:08',30,300.00),(12,29,'Oficina prática de compostagem doméstica e aproveitamento de resíduos orgânicos. Aprenda a fazer adubo em casa.','https://exemplo.com/oficina-compostagem',30,'Oficina de Compostagem Doméstica','feiras.png','aprovado_pago',NULL,'2025-10-03 23:10:08','2025-10-01 23:10:08','2025-10-14','15:00:00','Parque Ecológico - Bauru, SP','2025-10-06 23:10:08','2025-11-05 23:10:08',30,300.00),(13,27,'Degustação de vinhos orgânicos e biodinâmicos produzidos em vinícolas sustentáveis da região.','https://exemplo.com/degustacao-vinhos',80,'Degustação de Vinhos Orgânicos','feiras.png','aprovado_pago',NULL,'2025-10-05 23:10:08','2025-10-04 23:10:08','2025-11-10','17:00:00','Wine Bar Sustentável - São Roque, SP','2025-10-06 23:10:08','2025-11-05 23:10:08',30,300.00),(14,28,'Seminário sobre tecnologias sustentáveis na agricultura, incluindo energia solar, irrigação inteligente e automação.','https://exemplo.com/seminario-tecnologia',50,'Seminário: Tecnologia Sustentável','feiras.png','aprovado_pago',NULL,'2025-10-04 23:10:08','2025-10-02 23:10:08','2025-11-03','13:00:00','Centro de Tecnologia - Campinas, SP','2025-10-06 23:10:08','2025-11-05 23:10:08',30,300.00),(15,29,'Feira noturna com food trucks especializados em comida orgânica, música ao vivo e ambiente familiar.','https://exemplo.com/feira-noturna',0,'Feira Noturna Orgânica','feiras.png','aprovado_pago',NULL,'2025-10-05 23:10:08','2025-10-03 23:10:08','2025-10-20','18:00:00','Praça da Alimentação - Indaiatuba, SP','2025-10-06 23:10:08','2025-11-05 23:10:08',30,300.00),(16,28,'efyureguresfresgefyureguresfresgefyureguresfresg','http://localhost:3000/eventos',10,'Testetizinho de imagem','evento-1760011974717-88503222.jpg','aprovado_pendente_pagamento',NULL,'2025-10-09 09:44:23','2025-10-09 09:12:54','2026-01-24','09:00:00','efyureguresfresg',NULL,NULL,2,20.00),(18,28,'loren inpsun','http://localhost:3000/eventos',0,'Dia da laranja','evento-1760015667816-48432967.jpg','aprovado_pago',NULL,'2025-10-09 10:14:45','2025-10-09 10:14:27','2026-01-24','09:07:00','Av. Paulista','2025-10-06 22:58:32','2025-10-16 22:58:32',1,10.00);
/*!40000 ALTER TABLE `Eventos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favoritoseventos`
--

DROP TABLE IF EXISTS `Favoritoseventos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Favoritoseventos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuarioId` int NOT NULL,
  `eventoId` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  UNIQUE KEY `unique_fav` (`usuarioId`,`eventoId`),
  KEY `eventoId` (`eventoId`),
  CONSTRAINT `favoritoseventos_ibfk_1` FOREIGN KEY (`usuarioId`) REFERENCES `Usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `favoritoseventos_ibfk_2` FOREIGN KEY (`eventoId`) REFERENCES `Eventos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favoritoseventos`
--

LOCK TABLES `Favoritoseventos` WRITE;
/*!40000 ALTER TABLE `Favoritoseventos` DISABLE KEYS */;
INSERT INTO `Favoritoseventos` VALUES (1,30,9,'2025-10-14 11:53:21'),(2,30,18,'2025-10-14 11:56:41'),(3,30,11,'2025-10-14 11:56:45'),(4,30,15,'2025-10-14 11:58:58'),(5,30,13,'2025-10-14 11:58:59'),(6,28,9,'2025-10-14 11:59:34'),(7,28,11,'2025-10-14 11:59:35'),(8,28,4,'2025-10-14 12:01:45');
/*!40000 ALTER TABLE `Favoritoseventos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `logradouro`
--

DROP TABLE IF EXISTS `Logradouro`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Logradouro` (
  `id` int NOT NULL AUTO_INCREMENT,
  `Numero` varchar(255) NOT NULL,
  `CEP` varchar(8) NOT NULL,
  `Complemento` varchar(255) NOT NULL,
  `UsuarioId` int DEFAULT NULL,
  `NomeDestinatario` varchar(255) DEFAULT NULL,
  `CelularDestinatario` varchar(20) DEFAULT NULL,
  `is_principal` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  KEY `FK_Logradouro_Usuarios` (`UsuarioId`),
  CONSTRAINT `FK_Logradouro_Usuarios` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=57 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `logradouro`
--

LOCK TABLES `Logradouro` WRITE;
/*!40000 ALTER TABLE `Logradouro` DISABLE KEYS */;
INSERT INTO `Logradouro` VALUES (7,'aaaaaaa','06414007','12',8,'Betinho','(66) 66666-7773',0),(8,'aaaaaaa','06414007','13',8,'Amanda','(66) 66666-7772',0),(9,'aaaaaaa','06414007','14',8,'Marcio','(66) 66666-7774',0),(10,'aaaaaaa','06414007','15',12,'biriri','(66) 66666-7775',0),(11,'aaaaaaa','06414007','16',12,'juliete','(66) 66666-7778',0),(12,'aaaaaaa','06414007','17',12,'Rommanel','(66) 66666-7770',0),(13,'222','06414007','testetesteteste',8,'teste','(48) 37863-5763',0),(14,'999','06414007','xique xique bahia',13,'Amanda Legal','(54) 54545-4545',0),(29,'999','06310180','17B',19,'AgroBox Consumidor 3','(18) 87767-5645',1),(43,'999','06310180','17B',19,'AgroBox Consumidor 4','(18) 87767-5645',0),(44,'999','06414007','174B',30,'endereçooo','(38) 74872-4836',1),(52,'999','06414007','aaa',30,'aaaa','(84) 74873-8438',0),(53,'999','06414007','aaa',30,'aaaa','(84) 74873-8438',0),(54,'123','06414007','175B',34,NULL,NULL,0),(55,'123','06414007','62716',38,NULL,NULL,0),(56,'2131','06414007','23123',40,NULL,NULL,0);
/*!40000 ALTER TABLE `Logradouro` ENABLE KEYS */;
UNLOCK TABLES;



DROP TABLE IF EXISTS `Notificacoes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Notificacoes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuario_id` int NOT NULL,
  `tipo` enum('pedido','venda','evento','sistema','promocao') NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `mensagem` text NOT NULL,
  `referencia_id` int DEFAULT NULL,
  `referencia_tipo` varchar(50) DEFAULT NULL,
  `lida` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  KEY `usuario_id` (`usuario_id`),
  CONSTRAINT `notificacoes_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `Usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `notificacoes_ibfk_2` FOREIGN KEY (`usuario_id`) REFERENCES `Usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notificacoes`
--

LOCK TABLES `Notificacoes` WRITE;
/*!40000 ALTER TABLE `Notificacoes` DISABLE KEYS */;
INSERT INTO `Notificacoes` VALUES (13,28,'sistema','Bem-vindo ao AgroBox!','Obrigado por se cadastrar em nossa plataforma.',NULL,NULL,1,'2025-10-08 01:44:44'),(14,30,'sistema','Bem-vindo ao AgroBox!','Obrigado por se cadastrar em nossa plataforma.',NULL,NULL,1,'2025-10-10 01:44:44'),(15,28,'venda','Novo Pedido','Novo pedido #001 recebido!',1,'pedido',0,'2025-10-14 23:46:49'),(16,28,'venda','Pagamento Recebido','Pagamento do cliente João Silva efetuado.',1,'pedido',0,'2025-10-15 00:46:49'),(17,28,'venda','Pedido Preparado','Pedido #001 marcado como preparado.',1,'pedido',1,'2025-10-12 01:46:49'),(18,28,'venda','Pedido Entregue','Pedido #002 foi entregue ao cliente.',2,'pedido',1,'2025-10-13 01:46:49'),(19,30,'pedido','Pedido Realizado','Seu pedido #001 foi realizado com sucesso!',1,'pedido',0,'2025-10-15 00:46:53'),(20,30,'pedido','Pagamento Confirmado','Pagamento do produto \"Maçã Orgânica\" foi confirmado.',1,'pedido',0,'2025-10-15 01:16:53'),(21,30,'pedido','Pedido em Transporte','Seu pedido #001 está em transporte.',1,'pedido',1,'2025-10-13 01:46:53'),(22,30,'pedido','Pedido Entregue','Seu pedido #002 foi entregue com sucesso!',2,'pedido',1,'2025-10-14 01:46:53');
/*!40000 ALTER TABLE `Notificacoes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pedido_itens`
--

DROP TABLE IF EXISTS `Pedido_itens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Pedido_itens` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pedido_id` int DEFAULT NULL,
  `produto_id` int DEFAULT NULL,
  `vendedor_id` int DEFAULT NULL,
  `quantidade` int DEFAULT NULL,
  `valor_unitario` decimal(10,2) DEFAULT NULL,
  `valor_total` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `pedido_id` (`pedido_id`),
  KEY `produto_id` (`produto_id`),
  KEY `vendedor_id` (`vendedor_id`),
  CONSTRAINT `pedido_itens_ibfk_1` FOREIGN KEY (`pedido_id`) REFERENCES `Pedidos` (`id`),
  CONSTRAINT `pedido_itens_ibfk_2` FOREIGN KEY (`produto_id`) REFERENCES `Produtos` (`id`),
  CONSTRAINT `pedido_itens_ibfk_3` FOREIGN KEY (`vendedor_id`) REFERENCES `Vendedores` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pedido_itens`
--

LOCK TABLES `Pedido_itens` WRITE;
/*!40000 ALTER TABLE `Pedido_itens` DISABLE KEYS */;
INSERT INTO `Pedido_itens` VALUES (1,1,12,10,3,4.20,12.60),(2,1,13,10,1,3.80,3.80),(3,2,12,10,3,4.20,12.60),(4,2,13,10,1,3.80,3.80),(5,3,12,10,3,4.20,12.60),(6,3,13,10,1,3.80,3.80),(7,4,12,10,3,4.20,12.60),(8,4,13,10,1,3.80,3.80);
/*!40000 ALTER TABLE `Pedido_itens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pedidos`
--

DROP TABLE IF EXISTS `Pedidos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Pedidos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `cliente_id` int DEFAULT NULL,
  `logradouroid` int DEFAULT NULL,
  `valor_total` decimal(10,2) DEFAULT NULL,
  `status_id` int DEFAULT NULL,
  `data_pedido` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `cliente_id` (`cliente_id`),
  KEY `endereco_id` (`logradouroid`),
  KEY `status_id` (`status_id`),
  CONSTRAINT `pedidos_ibfk_1` FOREIGN KEY (`cliente_id`) REFERENCES `Usuarios` (`id`),
  CONSTRAINT `pedidos_ibfk_2` FOREIGN KEY (`logradouroid`) REFERENCES `Logradouro` (`id`),
  CONSTRAINT `pedidos_ibfk_3` FOREIGN KEY (`status_id`) REFERENCES `Status` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pedidos`
--

LOCK TABLES `Pedidos` WRITE;
/*!40000 ALTER TABLE `Pedidos` DISABLE KEYS */;
INSERT INTO `Pedidos` VALUES (1,19,NULL,16.40,8,'2025-09-13 15:47:06'),(2,19,NULL,16.40,7,'2025-09-13 15:47:28'),(3,19,NULL,16.40,9,'2025-09-13 15:47:31'),(4,19,NULL,16.40,6,'2025-09-13 15:47:40');
/*!40000 ALTER TABLE `Pedidos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `perfil`
--

DROP TABLE IF EXISTS `Perfil`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Perfil` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ImgPerfil` blob,
  `UsuarioId` int NOT NULL,
  `Descricao` text,
  `NomeUsuario` varchar(50) DEFAULT NULL,
  `ImgPathPerfil` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  KEY `UsuarioId` (`UsuarioId`),
  CONSTRAINT `Perfil_ibfk_1` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `perfil`
--

LOCK TABLES `Perfil` WRITE;
/*!40000 ALTER TABLE `Perfil` DISABLE KEYS */;
INSERT INTO `Perfil` VALUES (1,NULL,14,'          aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\r\n        ','Camilex das Verdes','fotoPerfil-1754078554990.png'),(2,NULL,13,'oiee isso é um teste =)','Amandinha','fotoPerfil-1754079768157.png'),(3,NULL,30,'','Amanda',NULL),(4,NULL,28,'','Mariana Santos',NULL);
/*!40000 ALTER TABLE `Perfil` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Planosconsumidores`
--

DROP TABLE IF EXISTS `Planosconsumidores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Planosconsumidores` (
  `id` int NOT NULL AUTO_INCREMENT,
  `VendedorId` int DEFAULT NULL,
  `TipoPlano` enum('Essencial','Equilíbrio','Vitalidade') DEFAULT 'null',
  `DataInicio` date NOT NULL,
  `DataExpiracao` date NOT NULL,
  `Ativo` tinyint(1) DEFAULT '1',
  `DataCriacao` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `DataAtualizacao` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `VendedorId` (`VendedorId`),
  CONSTRAINT `Planosconsumidores_ibfk_1` FOREIGN KEY (`VendedorId`) REFERENCES `Vendedores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;


--
-- Table structure for table `produtos`
--

DROP TABLE IF EXISTS `Produtos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Produtos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `VendedorId` int NOT NULL,
  `DescricaoProduto` varchar(255) NOT NULL,
  `NomeProduto` varchar(255) NOT NULL,
  `Valor` decimal(10,2) DEFAULT NULL,
  `CategoriaId` int NOT NULL,
  `ImgProduto` blob,
  `ImgPath` varchar(255) DEFAULT NULL,
  `Quantidade` int NOT NULL DEFAULT '0',
  `DataCadastro` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `Ativo` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  KEY `VendedorId` (`VendedorId`),
  KEY `CategoriaId` (`CategoriaId`),
  CONSTRAINT `Produtos_ibfk_1` FOREIGN KEY (`VendedorId`) REFERENCES `Vendedores` (`id`),
  CONSTRAINT `Produtos_ibfk_2` FOREIGN KEY (`CategoriaId`) REFERENCES `Categorias` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `produtos`
--

LOCK TABLES `Produtos` WRITE;
/*!40000 ALTER TABLE `Produtos` DISABLE KEYS */;
INSERT INTO `Produtos` VALUES (1,9,'Batata fresca colhida diariamente','Batata',5.90,3,NULL,'batata.png',100,'2025-09-02 15:21:44',1,0,0),(2,9,'Cenoura orgânica cultivada sem agrotóxicos','Cenoura',4.50,3,NULL,'cenoura.png',80,'2025-09-02 15:21:44',1,0,0),(3,9,'Beterraba fresca e saborosa','Beterraba',6.20,3,NULL,'beterraba.png',60,'2025-09-02 15:21:44',1,0,0),(4,9,'Alface crespa fresquinha','Alface',2.50,2,NULL,'alface.png',70,'2025-09-02 15:21:44',1,0,0),(5,9,'Couve orgânica para sucos e refogados','Couve',3.20,2,NULL,'couve.png',50,'2025-09-02 15:21:44',1,0,0),(6,9,'Brócolis fresco e nutritivo','Brócolis',4.80,2,NULL,'brocolis.png',40,'2025-09-02 15:21:44',1,0,0),(7,9,'Alho selecionado','Alho',3.50,3,NULL,'alho.png',30,'2025-09-02 15:21:44',1,0,0),(8,9,'Salsa fresca para temperos','Salsa',1.90,7,NULL,'salsa.png',200,'2025-09-02 15:21:44',1,0,0),(9,9,'Hortelã aromática','Hortelã',2.20,7,NULL,'hortela.png',150,'2025-09-02 15:21:44',1,0,0),(10,9,'Manjericão fresco','Manjericão',2.80,7,NULL,'manjericao.png',100,'2025-09-02 15:21:44',1,0,0),(11,10,'Maçã verde importada','Maçã Verde',8.90,1,NULL,'maça-verde.png',150,'2025-09-02 15:21:44',1,0,1),(12,10,'Banana prata nanica','Banana',4.20,1,NULL,'banana.png',200,'2025-09-02 15:21:44',1,0,1),(13,10,'Laranja pera suculenta','Laranja',3.80,1,NULL,'laranja.png',180,'2025-09-02 15:21:44',1,0,1),(14,10,'Mamão papaia maduro','Mamão',6.50,1,NULL,'mamao.png',70,'2025-09-02 15:21:44',1,0,1),(15,10,'Limão taiti fresco','Limão',2.90,1,NULL,'limão.png',120,'2025-09-02 15:21:44',1,0,1),(16,10,'Abacate hass premium','Abacate',7.80,1,NULL,'abacate.png',60,'2025-09-02 15:21:44',1,0,1),(17,10,'Manga palmer de qualidade','Manga',5.90,1,NULL,'manga.png',90,'2025-09-02 15:21:44',1,0,1),(18,10,'Morango orgânico','Morango',9.50,1,NULL,'morango.png',40,'2025-09-02 15:21:44',1,0,1),(19,10,'Aveia em flocos finos','Aveia',5.90,5,NULL,'aveia.png',120,'2025-09-02 15:21:44',0,0,1),(20,10,'Milho verde selecionado','Milho',3.50,4,NULL,'milho.png',180,'2025-09-02 15:21:44',1,0,1),(21,11,'Abacaxi doce e suculento','Abacaxi',10.90,1,NULL,'abacaxi.png',50,'2025-09-02 15:21:44',1,0,1),(22,11,'Açaí puro premium','Açaí',15.90,1,NULL,'açai.png',30,'2025-09-02 15:21:44',1,0,1),(23,11,'Goiaba vermelha madura','Goiaba',6.80,1,NULL,'goiaba.png',80,'2025-09-02 15:21:44',1,0,1),(24,11,'Maracujá azedo para sucos','Maracujá',7.50,1,NULL,'maracuja.png',60,'2025-09-02 15:21:44',1,0,1),(25,11,'Melancia sem semente','Melancia',12.90,1,NULL,'melancia.png',25,'2025-09-02 15:21:44',1,0,1),(26,11,'Melão amarelo','Melão',9.80,1,NULL,'melao-sapo.png',35,'2025-09-02 15:21:44',1,0,1),(27,11,'Pera williams importada','Pera',8.40,1,NULL,'pera.png',70,'2025-09-02 15:21:44',1,0,1),(28,11,'Kiwi verde fresco','Kiwi',11.90,1,NULL,'kiwl.png',45,'2025-09-02 15:21:44',1,0,1),(29,11,'Batata doce roxa','Batata Doce',5.20,8,NULL,'batata-doce.png',100,'2025-09-02 15:21:44',1,0,1),(30,11,'Mandioca de qualidade','Mandioca',4.90,8,NULL,'madioca.png',90,'2025-09-02 15:21:44',1,0,1),(31,10,'dfiejfoiew','Amora',100.00,1,NULL,'produto-1759801533115-267923586.jpg',50,'2025-09-27 02:25:28',1,0,0),(32,10,'awjefkijreheaouhfouaw','gdehfcuiejapfja',1.00,5,NULL,'produto-1759801513629-167363037.jpg',50,'2025-10-01 16:43:49',0,0,0);
/*!40000 ALTER TABLE `Produtos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `produtosdestaque`
--



--
-- Table structure for table `redessociais`
--

DROP TABLE IF EXISTS `Redessociais`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Redessociais` (
  `id` int NOT NULL AUTO_INCREMENT,
  `NomeRedeSocial` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `redessociais`
--

LOCK TABLES `Redessociais` WRITE;
/*!40000 ALTER TABLE `Redessociais` DISABLE KEYS */;
/*!40000 ALTER TABLE `Redessociais` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `status`
--

DROP TABLE IF EXISTS `Status`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Status` (
  `id` int NOT NULL AUTO_INCREMENT,
  `TituloStatus` enum('A pagar','Em andamento','Finalizado','Cancelado','Pedido Realizado','Pagamento Confirmado','Em transporte','Pedido Entregue','Preparado') DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `status`
--

LOCK TABLES `Status` WRITE;
/*!40000 ALTER TABLE `Status` DISABLE KEYS */;
INSERT INTO `Status` VALUES (1,'A pagar'),(2,'Em andamento'),(3,'Finalizado'),(4,'Cancelado'),(5,'Pedido Realizado'),(6,'Pagamento Confirmado'),(7,'Em transporte'),(8,'Pedido Entregue'),(9,'Preparado');
/*!40000 ALTER TABLE `Status` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `Usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `Celular` varchar(20) DEFAULT NULL,
  `Email` char(35) NOT NULL,
  `NomeCompleto` varchar(80) NOT NULL,
  `DataNascimento` date NOT NULL,
  `Senha` varchar(100) DEFAULT NULL,
  `EmailVerificado` tinyint(1) NOT NULL DEFAULT '0',
  `DataCadastro` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `Ativo` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  UNIQUE KEY `Email` (`Email`),
  UNIQUE KEY `Celular` (`Celular`)
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `Usuarios` WRITE;
/*!40000 ALTER TABLE `Usuarios` DISABLE KEYS */;
INSERT INTO `Usuarios` VALUES (4,NULL,'amanda.novais@batata.com','AMANDA NOOB DA SILVA','2007-01-24','$2b$10$oznZjQh2/FduCG.blILygOPLH43ZSt.BnVMX9D2z3o2BdvmDTxpP.',0,'2025-09-26 22:53:45',1),(6,NULL,'camila@gmail.com','Camila Consumidora','2002-01-04','$2b$10$JKAXeKkhcjVMg2vZcTNjj.qmfZUn4r28lhNOpVZKLHcnc0JmYmj9C',0,'2025-09-26 22:53:45',1),(7,NULL,'Julia@gmail.com','Amanda Novais','1998-03-05','$2b$10$JW8zLBlfeUdsikuGYCkR/Ot1Vs7iMiqMCmCs4IfXJiAF1EgWmjbz6',0,'2025-09-26 22:53:45',1),(8,'(66) 66666-7777','joaovendedor1@gmail.com','Amanda Novais Oliveira','2005-01-24','$2b$10$xCFEOcrOxmcmedQ/mcmJz.glGW5vdKzzFVQ6tpklTQ6/.fErb4kVm',0,'2025-09-26 22:53:45',1),(9,'(18) 18181-8181','joaovendedor3@gmail.com','Amanda Novais Cunha','2000-01-18','$2b$10$BbtOMPpWyGVbcDJMttw6aOsnY8BXCKAj/SrviQp4RSbZpp42VVhIS',0,'2025-09-26 22:53:45',1),(10,NULL,'nathan@gmail.com','nathan antonio','2007-01-11','$2b$10$kJ3scf0JLNWV.aCrEIHXvO2ACkW0QIp4n0yRAxnj/0zeEjrSWllS6',0,'2025-09-26 22:53:45',1),(11,NULL,'kawan272845@gmail.com','Kawan Barreto','2002-08-28','$2b$10$iMxtF96HxRpIwsrMenmzpOaO.SA/LDiaAzZey7DtS6fy8c/bheOVy',0,'2025-09-26 22:53:45',1),(12,NULL,'edmir@gmail.com','Edmir Souza','2004-11-12','$2b$10$Rc.yPp3uketRjgj8cpV3xu.QQv4NSVu0D.pos8mEIMES4DH7A15Oa',0,'2025-09-26 22:53:45',1),(13,'(00) 00000-0000','Amandinha@gmail.com','Amandinha Novais Cunha','0003-02-02','$2b$10$LQkbGBq2k3rZ8gqucqNFqOcAlti9wKOHdt54ebCqVDY6bXAD.UIBW',0,'2025-09-26 22:53:45',1),(14,'(44) 44444-4444','Camilex@gmail.com','Camila Silva Brito','2001-01-01','$2b$10$O/2RhkEdRr0T5GmPUyYJduu2fQsGvvL54F4bhlwd51ixPMuaVZiNq',0,'2025-09-26 22:53:45',1),(15,NULL,'joaomanoel@gmail.com','João Manoel Figueiredo','2000-07-23','$2b$10$QtOMM1OWCtUeKmthMZzkGeJhNmahOViVfXCcQ60CAeEVTE5nRC9pW',0,'2025-09-26 22:53:45',1),(16,NULL,'kaiquebonfim@gmail.com','Kaique Bonfim da Silva','1762-04-29','$2b$10$CUTRsHDhuESfZpPhUeLu2ehUIWCpfwW/OLQbQEFiwo6CHoaMTvYJ.',0,'2025-09-26 22:53:45',1),(17,NULL,'omio@gmail.com','Portuga mio','1999-12-27','$2b$10$Q/zyHuckzzrMR4D5rsF0Yum9SH.lEOjzkH5xbxjKvTZY/1vS6oz.6',0,'2025-09-26 22:53:45',1),(18,NULL,'portugaV@gmail.com','Portuga Vendedor','2006-01-31','$2b$10$ZRd.7bwXb6Z1svU5L11rxekHtHHQrrqt.CvdFoCh0nImXsHPtNN3u',0,'2025-09-26 22:53:45',1),(19,NULL,'agroboxfieb@gmail.com','Agro Box','2007-01-01','$2b$10$pz6zWThurUe8NqTuekPYGugJ7xVVoT87R5O2A1PFdWR00DL6TUdu2',1,'2025-09-26 22:53:45',1),(20,NULL,'juliano@gmail.com','Juliano Mariano','2007-01-01','$2b$10$nHJ2JkM9BDDROjEfz3Dc1eAQR8WNsxYqAOcGVgqLIg8TSP.sDt8qK',0,'2025-09-26 22:53:45',1),(21,NULL,'fernanda@gmail.com','Fernanda Julia','2007-01-24','$2b$10$Sa0nVROTE5QBtpq6nxZL1etGXLy4Ya/XYSINvEomqAT9sf0YIe/Pq',0,'2025-09-26 22:53:45',1),(22,NULL,'verificar@gmail.com','Teste verificar','2007-02-24','$2b$10$78/MVDREvMZdoNGsdWT1t.9C4VB7Xc26EXeG0AW76iAAV5YMe2R6y',0,'2025-09-26 22:53:45',1),(23,NULL,'caio.aquino.santana@gmail.com','Caio Aquino','2000-01-24','$2b$10$h3xjiY7AuEwqKj8uWqXq/OwH5zlZ2HGo9VB8YOa529MpIhPnIYBz2',0,'2025-09-26 22:53:45',1),(24,NULL,'ldarkrai.boss@gmail.com','Dan Dan','2000-01-24','$2b$10$C/Uqps97Vy0nq.zOBdO9reJHw6pqStggWe.dituiNud4bDm6hK6xm',0,'2025-09-26 22:53:45',1),(25,NULL,'conceicaocom362@gmail.com','Conceição Novais','1979-12-27','$2b$10$T/1GX7ZswFi1JZd/wNxPgeLcE3hpsM2qK4AOY4EuirF0Wtqvv0ccu',1,'2025-09-26 22:53:45',1),(26,NULL,'cc03235@gmail.com','Conceicao Com','2000-01-24','$2b$10$ynoQJGtvJwAvHic0g1ocCOJgB0bjd9q18qJ.GhdRroCHK.ItGm.t2',1,'2025-09-26 22:53:45',1),(27,'(11) 96576-5213','joao.silva@email.com','Jão Silva Santos','1985-03-15','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',1,'2025-09-26 22:53:45',1),(28,'11999990002','maria.santos@email.com','Maria Santos','1990-07-22','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',1,'2025-09-26 22:53:45',1),(29,'11999990003','carlos.oliveira@email.com','Carlos Oliveira','1982-11-30','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',1,'2025-09-26 22:53:45',1),(30,NULL,'amanda.novais2401@gmail.com','Amanda Novaiss','2000-01-24','$2b$10$tHMbkZQ2Hyg0ZkkFlA89yusacFTQVf.uFkhca4A1M3G6KZdz3HGm6',1,'2025-09-26 22:53:45',1),(31,NULL,'juliabarros@email.com','Julia Barros','0007-01-24','$2b$10$ML.fQBjYzE0JuoYHFA7DVOglu8cPMq3lItWRN.rbPzBtQJLQwelNC',0,'2025-09-27 22:52:17',1),(32,NULL,'endereco.teste@email.com','endereco teste','2007-01-24','$2b$10$YvrPmtQ1e06HBVagousVgO9MUdk8Mz7ABolNh6yuiPy3QK0GEMv2G',0,'2025-10-03 02:37:15',1),(33,NULL,'testetesteteste@gmail.com','endereco teste','2007-01-24','$2b$10$y3dF3h5MSaz6wfX75IpxS.SQ2iEh6nJUoKunX1kKSre4fTdvQbcYq',0,'2025-10-03 02:38:00',1),(34,NULL,'testizinhos@email.com','Testizinho bbs','2007-01-24','$2b$10$I4KlcCe2bLQp3Xnqz3Ghe.osqw3FFI9KmMzNkiZ5CgAsDeaRpYAfO',0,'2025-10-04 00:53:40',1),(35,NULL,'amandinha.teste@email.com','Amandinha testeeee','2007-01-24','$2b$10$wbi90BapRnuifHZBfdIFMu5qA1xWnjuWdlUUSpJufRv7vSqAZRZvy',0,'2025-10-04 00:56:23',1),(36,NULL,'amandinha.teste111@email.com','Amandinha testeeee','2007-01-24','$2b$10$5XkNK5WhFls8nYvbJ3bAD.jJfImVpUQZxEJJu031ZBLyKWzfCfcx2',0,'2025-10-04 00:57:08',1),(37,NULL,'maria.santos1234567@email.com','Amanda Novais','2007-01-24','$2b$10$kfHOeycfiSURjxUjtKXusu1/F4hoD8sE1narytGofeyJ5JNZsZD9C',0,'2025-10-04 01:55:23',1),(38,NULL,'maria.santos00000@email.com','AManda Novais','2007-01-24','$2b$10$gop.F4cB7bpLP7Uau4g8/OITGkpPvdWdvWIZYISIqyOYL05qNv/gi',0,'2025-10-04 02:14:08',1),(39,NULL,'maria.santo111111111111s@email.com','Amanda Novais','2007-01-24','$2b$10$pH4Soopc4h/2ilAN4KYz1O4BD1.Xfit2ynUgDOQBAt3C2QvhHFTMy',0,'2025-10-04 02:59:30',1),(40,NULL,'maria.santoNovaiss@email.com','Amanda Novais','2007-01-24','$2b$10$t5nLujokIow7A75k72RAr.7/F8Vj22Khg37Lu3Xyrzu1OaSXrr7ye',0,'2025-10-04 04:05:04',1);
/*!40000 ALTER TABLE `Usuarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendedores`
--

DROP TABLE IF EXISTS `Vendedores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Vendedores` (
  `id` int NOT NULL AUTO_INCREMENT,
  `UsuarioId` int NOT NULL,
  `CNPJ` char(18) NOT NULL,
  `LicençasDocumentos` blob,
  `RazaoSocial` varchar(255) DEFAULT NULL,
  `NomeFantasia` varchar(80) DEFAULT NULL,
  `RedeSociaisId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  UNIQUE KEY `UsuarioId` (`UsuarioId`),
  UNIQUE KEY `CNPJ` (`CNPJ`),
  KEY `RedeSociaisId` (`RedeSociaisId`),
  CONSTRAINT `Vendedores_ibfk_1` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuarios` (`id`),
  CONSTRAINT `Vendedores_ibfk_2` FOREIGN KEY (`RedeSociaisId`) REFERENCES `Redessociais` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendedores`
--

LOCK TABLES `Vendedores` WRITE;
/*!40000 ALTER TABLE `Vendedores` DISABLE KEYS */;
INSERT INTO `Vendedores` VALUES (2,9,'18.181.818/1818-18',NULL,NULL,NULL,NULL),(3,14,'44.444.444/4444-44',NULL,NULL,NULL,NULL),(4,18,'87.384.683/4235-72',NULL,NULL,NULL,NULL),(5,23,'89.987.348/7877-77',NULL,NULL,NULL,NULL),(6,24,'00.003.888/3838-33',NULL,NULL,NULL,NULL),(7,25,'52.995.555/5555-55',NULL,NULL,NULL,NULL),(8,26,'88.227.762/5555-77',NULL,NULL,NULL,NULL),(9,27,'43.434.343/4343-43',NULL,'João Silva Agro Ltda','Fazenda do João',NULL),(10,28,'98.765.432/0001-10',NULL,'Maria Santos Agricultura ME','Sítio da Maria',NULL),(11,29,'11.223.344/0001-55',NULL,'Carlos Oliveira Produtos Rurais','Agro Carlos',NULL),(12,32,'45.678.863/6399-99',NULL,NULL,NULL,NULL),(13,33,'22.211.112/2121-21',NULL,NULL,NULL,NULL),(14,34,'36.543.231/1111-11',NULL,NULL,NULL,NULL),(15,38,'67.887.654/0000-00',NULL,NULL,NULL,NULL),(16,39,'56.666.666/6666-66',NULL,NULL,NULL,NULL),(17,40,'12.345.679/6430-00',NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `Vendedores` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-10-15  9:17:00


