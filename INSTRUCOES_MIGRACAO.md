# Instruções para Migração: Planos de Vendedores → Planos de Consumidores

## ✅ Alterações Já Realizadas

### 1. Banco de Dados
- ✅ Script SQL criado (`migration_planos_consumidores.sql`)
- ✅ Nova tabela `Planosconsumidores` definida
- ✅ Remoção da tabela `ProdutosDestaque` planejada
- ✅ Atualização da tabela `PagamentosPlanos` planejada

### 2. Controllers
- ✅ `planosController.js` - Atualizado para trabalhar com consumidores
- ✅ `pagamentoPlanoController.js` - Atualizado para clientes
- ✅ `produtosController.js` - Funcionalidades de destaque removidas

### 3. Views
- ✅ `navbar.ejs` - Premium condicionado (oculto para vendedores)

### 4. Rotas
- ✅ Rotas de destaque removidas
- ✅ Rotas de planos atualizadas para clientes

## 🔄 Próximos Passos Necessários

### 1. Executar Migração do Banco
```sql
-- Execute o arquivo migration_planos_consumidores.sql
-- ATENÇÃO: Faça backup antes de executar!
```

### 2. Atualizar Views de Premium
- Verificar se a página `pages/premium.ejs` está adequada para clientes
- Remover referências a funcionalidades de vendedor na página premium

### 3. Verificar e Atualizar JavaScript Frontend
- Verificar arquivos JS que fazem chamadas para rotas de destaque
- Remover ou comentar código relacionado a destaque de produtos

### 4. Limpar Código Não Utilizado
- Remover imports não utilizados nos controllers
- Limpar funções relacionadas a destaque que não são mais chamadas

### 5. Testes
- Testar login como cliente e acesso à página premium
- Testar login como vendedor (premium deve estar oculto)
- Testar processo de compra de planos por clientes

## 📋 Verificações Importantes

### Antes da Migração:
- [ ] Backup completo do banco de dados
- [ ] Verificar se há planos ativos de vendedores importantes
- [ ] Documentar configurações atuais

### Após a Migração:
- [ ] Verificar se navbar funciona corretamente para ambos os tipos de usuário
- [ ] Testar fluxo completo de compra de planos por clientes
- [ ] Verificar se vendedores não conseguem mais acessar funcionalidades de planos
- [ ] Testar se produtos ainda são exibidos corretamente (sem destaque)

## 🚨 Pontos de Atenção

1. **Sessões Ativas**: Usuários logados podem precisar fazer logout/login após a migração
2. **Cache**: Limpar cache do navegador e servidor se necessário
3. **Logs**: Monitorar logs para erros relacionados às mudanças
4. **Performance**: A remoção das colunas de destaque pode afetar queries existentes

## 📞 Em Caso de Problemas

Se algo der errado durante a migração:

1. **Restaurar Backup**: Use o backup do banco de dados
2. **Reverter Código**: Use git para reverter as alterações
3. **Verificar Logs**: Analise logs de erro para identificar problemas específicos

## 🎯 Resultado Esperado

Após a migração completa:
- ✅ Vendedores não veem mais o link "Premium" na navbar
- ✅ Clientes podem acessar e comprar planos premium
- ✅ Funcionalidades de destaque de produtos foram completamente removidas
- ✅ Sistema mais limpo e focado na nova regra de negócio