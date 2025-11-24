# 🚀 Guia Completo de Configuração do Supabase

Este guia vai te ajudar a configurar o banco de dados Supabase para o projeto de Lista de Tarefas.

## 📋 Pré-requisitos

- Conta no GitHub (para criar conta no Supabase)
- Navegador web atualizado

## 🔧 Passo a Passo

### 1. Criar Conta no Supabase

1. Acesse: https://supabase.com
2. Clique em **"Start your project"** ou **"Sign in"**
3. Faça login com sua conta do GitHub (ou crie uma conta)
4. Clique em **"New Project"**

### 2. Criar Novo Projeto

1. **Nome do Projeto**: `tasklist-ti` (ou qualquer nome que preferir)
2. **Database Password**: Crie uma senha forte e **ANOTE ELA** (você vai precisar depois)
3. **Region**: Escolha a região mais próxima (ex: `South America (São Paulo)`)
4. **Pricing Plan**: Selecione **"Free"** (plano gratuito)
5. Clique em **"Create new project"**

⏳ Aguarde alguns minutos enquanto o Supabase cria seu projeto (pode levar 1-2 minutos)

### 3. Obter Credenciais da API

1. No painel do Supabase, vá em **Settings** (ícone de engrenagem no menu lateral)
2. Clique em **API**
3. Você verá duas informações importantes:
   - **Project URL**: Algo como `https://xxxxxxxxxxxxx.supabase.co`
   - **Project API keys**: 
     - **anon/public**: Esta é a chave que você precisa (chave pública)

### 4. Criar a Tabela no Banco de Dados

1. No menu lateral, clique em **SQL Editor**
2. Clique em **"New query"**
3. Abra o arquivo `database/schema.sql` deste projeto
4. Copie **TODO** o conteúdo do arquivo
5. Cole no editor SQL do Supabase
6. Clique em **"Run"** (ou pressione `Ctrl+Enter`)

✅ Você deve ver uma mensagem de sucesso: "Success. No rows returned"

### 5. Configurar o Projeto

1. Abra o arquivo `config.js` na raiz do projeto
2. Substitua `SUA_URL_DO_SUPABASE_AQUI` pela **Project URL** que você copiou
3. Substitua `SUA_CHAVE_ANON_AQUI` pela chave **anon/public** que você copiou

Exemplo:
```javascript
const SUPABASE_CONFIG = {
    url: 'https://abcdefghijklmnop.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYzODk2NzI5MCwiZXhwIjoxOTU0NTQzMjkwfQ.exemplo123456789'
};
```

### 6. Testar a Conexão

1. Abra o arquivo `index.html` no navegador
2. Abra o **Console do Desenvolvedor** (F12)
3. Você deve ver uma das seguintes mensagens:
   - ✅ `Supabase conectado com sucesso!` - Tudo funcionando!
   - ⚠️ `Supabase não configurado. Usando localStorage.` - Verifique se preencheu o `config.js` corretamente

### 7. Migrar Dados do localStorage (Opcional)

Se você já tinha tarefas salvas no localStorage e quer migrá-las para o Supabase:

1. Abra o console do navegador (F12)
2. Execute este comando:
```javascript
// Carrega tarefas do localStorage
const localTasks = JSON.parse(localStorage.getItem('tasklist_tasks') || '[]');
console.log('Tarefas encontradas:', localTasks.length);

// As tarefas serão automaticamente sincronizadas quando você adicionar/editar uma tarefa
```

## 🔒 Segurança

O Supabase usa **Row Level Security (RLS)** para proteger seus dados. A política atual permite todas as operações (público). 

**Para produção**, você deve criar políticas mais restritivas no painel do Supabase:
1. Vá em **Authentication** > **Policies**
2. Crie políticas específicas conforme sua necessidade

## 📊 Verificar Dados no Supabase

Para ver suas tarefas no banco de dados:

1. No painel do Supabase, vá em **Table Editor**
2. Selecione a tabela **tasks**
3. Você verá todas as tarefas cadastradas

## 🐛 Solução de Problemas

### Erro: "Failed to fetch"
- Verifique se a URL do Supabase está correta no `config.js`
- Verifique se a chave anon está correta
- Verifique sua conexão com a internet

### Erro: "relation 'tasks' does not exist"
- Execute o script SQL novamente (passo 4)
- Verifique se a tabela foi criada em **Table Editor**

### Erro: "new row violates row-level security policy"
- Vá em **Authentication** > **Policies** no Supabase
- Verifique se a política está habilitada e permite operações públicas

### Tarefas não aparecem
- Abra o console do navegador (F12) e verifique se há erros
- Verifique se o Supabase está conectado (deve aparecer a mensagem de sucesso)
- Verifique se as tarefas existem na tabela no Supabase

## 📚 Recursos Adicionais

- [Documentação do Supabase](https://supabase.com/docs)
- [Guia de SQL do Supabase](https://supabase.com/docs/guides/database)
- [API Reference](https://supabase.com/docs/reference/javascript/introduction)

## ✅ Pronto!

Agora seu projeto está configurado com banco de dados! As tarefas serão salvas no Supabase e você pode acessá-las de qualquer lugar.

