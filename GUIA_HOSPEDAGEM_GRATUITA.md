# 🚀 Guia de Hospedagem Gratuita com Domínio Próprio

Este guia apresenta as **melhores opções gratuitas** para hospedar seu projeto de Lista de Tarefas com suporte a **domínio próprio**.

---

## 🏆 Melhores Opções (Recomendadas)

### 1. **Cloudflare Pages** ⭐ (MAIS RECOMENDADO)

**Por que escolher:**
- ✅ **100% Gratuito** e ilimitado
- ✅ **Domínio próprio** gratuito
- ✅ **SSL automático** (HTTPS)
- ✅ **CDN global** (site rápido no mundo todo)
- ✅ **Deploy automático** via GitHub/GitLab
- ✅ **Sem limites** de largura de banda
- ✅ **Sem anúncios**

**Limitações:**
- Precisa de conta no GitHub/GitLab (também gratuito)

---

### 2. **GitHub Pages**

**Por que escolher:**
- ✅ **100% Gratuito**
- ✅ **Domínio próprio** gratuito
- ✅ **SSL automático**
- ✅ **Integração nativa** com GitHub
- ✅ **Fácil de usar**

**Limitações:**
- 1GB de armazenamento
- 100GB de largura de banda/mês
- Repositório público (ou GitHub Pro para privado)

---

### 3. **Netlify**

**Por que escolher:**
- ✅ **100% Gratuito**
- ✅ **Domínio próprio** gratuito
- ✅ **SSL automático**
- ✅ **Deploy contínuo**
- ✅ **Formulários** e funções serverless

**Limitações:**
- 100GB de largura de banda/mês
- 300 minutos de build/mês

---

### 4. **Vercel**

**Por que escolher:**
- ✅ **100% Gratuito**
- ✅ **Domínio próprio** gratuito
- ✅ **SSL automático**
- ✅ **Deploy instantâneo**
- ✅ **Otimizado para performance**

**Limitações:**
- 100GB de largura de banda/mês

---

## 📋 Guia Passo a Passo

### 🎯 OPÇÃO 1: Cloudflare Pages (Recomendado)

#### Passo 1: Preparar o Projeto no GitHub

1. **Crie uma conta no GitHub** (se não tiver)
   - Acesse: https://github.com
   - Clique em "Sign up"

2. **Crie um novo repositório**
   - Clique no "+" no canto superior direito
   - Escolha "New repository"
   - Nome: `tasklist` (ou qualquer nome)
   - Marque como **Public** (gratuito)
   - Clique em "Create repository"

3. **Faça upload dos arquivos**
   
   **Opção A - Via Interface Web:**
   - No repositório criado, clique em "uploading an existing file"
   - Arraste todos os arquivos do projeto:
     - `index.html`
     - `style.css`
     - `script.js`
     - `config.js`
     - `database/schema.sql` (opcional)
   - Clique em "Commit changes"

   **Opção B - Via Git (recomendado):**
   ```bash
   # No terminal, na pasta do projeto
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/tasklist.git
   git push -u origin main
   ```

#### Passo 2: Configurar Cloudflare Pages

1. **Crie conta no Cloudflare**
   - Acesse: https://dash.cloudflare.com/sign-up
   - Crie uma conta gratuita

2. **Conecte o GitHub**
   - No dashboard do Cloudflare, vá em **Pages**
   - Clique em **"Create a project"**
   - Escolha **"Connect to Git"**
   - Autorize o Cloudflare a acessar seu GitHub
   - Selecione o repositório `tasklist`
   - Clique em **"Begin setup"**

3. **Configure o Build** ⚠️ **IMPORTANTE!**
   - **Framework preset:** None (ou Static HTML)
   - **Build command:** (deixe COMPLETAMENTE VAZIO - não coloque nada!)
   - **Build output directory:** `/` (raiz) ou deixe vazio
   - **Root directory:** (deixe vazio ou `/`)
   - ⚠️ **NÃO configure "Deploy command"** - deixe vazio!
   - Clique em **"Save and Deploy"**
   
   **Se ainda der erro:**
   - Vá em **Settings** > **Builds & deployments**
   - Clique em **"Edit configuration"**
   - Remova QUALQUER comando de build
   - Salve e faça um novo deploy

4. **Aguarde o deploy**
   - O Cloudflare vai fazer o deploy automaticamente
   - Você receberá uma URL: `https://tasklist.pages.dev` (ou similar)

#### Passo 3: Configurar Domínio Próprio

1. **Adicione seu domínio no Cloudflare**
   - No projeto Pages, vá em **"Custom domains"**
   - Clique em **"Set up a custom domain"**
   - Digite seu domínio: `tarefas.seudominio.com` (ou `seudominio.com`)
   - Clique em **"Continue"**

2. **Configure os DNS**
   
   **Se seu domínio já está no Cloudflare:**
   - O Cloudflare configura automaticamente
   - Aguarde alguns minutos para propagar

   **Se seu domínio está em outro provedor:**
   - Você precisa adicionar um registro CNAME no seu provedor DNS:
     ```
     Tipo: CNAME
     Nome: tarefas (ou @ para raiz)
     Valor: tasklist.pages.dev
     TTL: Auto
     ```
   - Ou adicione o domínio completo no Cloudflare DNS:
     ```
     Tipo: CNAME
     Nome: tarefas
     Valor: tasklist.pages.dev
     Proxy: Ativado (nuvem laranja)
     ```

3. **Aguarde a propagação**
   - Pode levar de 5 minutos a 24 horas
   - O SSL será configurado automaticamente

#### ✅ Pronto!
- Seu site estará em: `https://tarefas.seudominio.com`
- Atualizações automáticas quando você fizer push no GitHub

---

### 🎯 OPÇÃO 2: GitHub Pages (Mais Simples)

#### Passo 1: Preparar Repositório

1. Siga os passos 1 e 2 da Opção 1 (criar repositório e fazer upload)

#### Passo 2: Ativar GitHub Pages

1. **No repositório, vá em Settings**
2. **Role até "Pages"** (menu lateral esquerdo)
3. **Em "Source"**, escolha:
   - Branch: `main` (ou `master`)
   - Folder: `/ (root)`
4. Clique em **"Save"**
5. Aguarde alguns minutos
6. Seu site estará em: `https://SEU_USUARIO.github.io/tasklist`

#### Passo 3: Configurar Domínio Próprio

1. **Crie um arquivo `CNAME`** na raiz do repositório:
   - Conteúdo: `tarefas.seudominio.com` (ou `seudominio.com`)

2. **Configure os DNS no seu provedor:**
   ```
   Tipo: CNAME
   Nome: tarefas (ou @)
   Valor: SEU_USUARIO.github.io
   TTL: 3600
   ```

3. **No GitHub Pages Settings:**
   - Adicione o domínio em "Custom domain"
   - Marque "Enforce HTTPS"

4. **Aguarde a propagação** (pode levar algumas horas)

#### ✅ Pronto!
- Site em: `https://tarefas.seudominio.com`

---

### 🎯 OPÇÃO 3: Netlify (Muito Fácil)

#### Passo 1: Criar Conta

1. Acesse: https://app.netlify.com/signup
2. Crie conta (pode usar GitHub para login)

#### Passo 2: Deploy

**Opção A - Arrastar e Soltar:**
1. No dashboard, arraste a pasta do projeto
2. Aguarde o deploy (alguns segundos)
3. Pronto! URL: `https://random-name.netlify.app`

**Opção B - Conectar GitHub:**
1. Clique em "Add new site" > "Import an existing project"
2. Conecte seu GitHub
3. Selecione o repositório
4. Deploy settings:
   - Build command: (deixe vazio)
   - Publish directory: `/` (raiz)
5. Clique em "Deploy site"

#### Passo 3: Domínio Próprio

1. **No site, vá em "Domain settings"**
2. Clique em **"Add custom domain"**
3. Digite: `tarefas.seudominio.com`
4. **Configure DNS:**
   - Netlify mostrará um registro para adicionar:
   ```
   Tipo: CNAME
   Nome: tarefas
   Valor: random-name.netlify.app
   ```
5. Adicione no seu provedor DNS
6. Aguarde propagação

#### ✅ Pronto!

---

## 🔧 Configuração do DNS (Importante!)

### Para Subdomínio (tarefas.seudominio.com):

```
Tipo: CNAME
Nome: tarefas
Valor: [URL fornecida pela plataforma]
TTL: 3600 (ou Auto)
```

### Para Domínio Raiz (seudominio.com):

**Cloudflare Pages:**
- Use um registro A ou CNAME conforme instruções

**GitHub Pages:**
```
Tipo: A
Nome: @
Valor: 185.199.108.153
Valor: 185.199.109.153
Valor: 185.199.110.153
Valor: 185.199.111.153
```

**Netlify:**
- Use o registro fornecido no painel

---

## 📝 Checklist Final

Antes de publicar:

- [ ] Projeto no GitHub/GitLab
- [ ] Deploy feito na plataforma escolhida
- [ ] Site acessível na URL temporária
- [ ] Domínio configurado no DNS
- [ ] SSL/HTTPS ativado (automático na maioria)
- [ ] Teste: `https://seudominio.com/tasklist/`
- [ ] Console do navegador sem erros (F12)
- [ ] Teste adicionar tarefa
- [ ] Verifique Supabase conectando

---

## 🎯 Recomendação Final

**Use Cloudflare Pages** porque:
- ✅ Totalmente gratuito e ilimitado
- ✅ Mais rápido (CDN global)
- ✅ Mais confiável
- ✅ SSL automático
- ✅ Deploy automático
- ✅ Fácil configuração de domínio

---

## 🆘 Solução de Problemas

### ❌ Erro: "Missing entry-point to Worker script"

**Problema:** Cloudflare está tentando usar Wrangler (Workers) em vez de Pages estático.

**Solução:**
1. No painel do Cloudflare Pages, vá em **Settings** > **Builds & deployments**
2. Clique em **"Edit configuration"**
3. **Remova COMPLETAMENTE** o campo "Build command" (deixe vazio)
4. **Remova COMPLETAMENTE** o campo "Deploy command" (deixe vazio)
5. **Framework preset:** Selecione "None" ou "Static HTML"
6. **Build output directory:** Deixe vazio ou coloque `/`
7. Salve e faça um novo deploy

**Alternativa - Deploy Manual:**
1. No dashboard do Cloudflare Pages
2. Clique em **"Upload assets"** (em vez de conectar Git)
3. Faça upload de um ZIP com todos os arquivos
4. Isso funciona imediatamente sem configuração de build

### Site não carrega
- Verifique se o deploy foi concluído
- Aguarde alguns minutos para propagação
- Limpe cache do navegador (Ctrl+F5)

### Domínio não funciona
- Verifique se os DNS estão corretos
- Use ferramentas: https://dnschecker.org
- Aguarde até 24h para propagação completa

### Erro 404
- Verifique se `index.html` está na raiz
- Verifique configurações de build/publish directory

### HTTPS não funciona
- Aguarde alguns minutos (SSL é automático)
- Verifique se o domínio está configurado corretamente

---

## 📞 Próximos Passos

1. Escolha uma plataforma (recomendo Cloudflare Pages)
2. Siga o guia passo a passo
3. Configure seu domínio
4. Teste tudo
5. Compartilhe o link! 🎉

---

**Dica:** Todas essas plataformas são gratuitas e confiáveis. Escolha a que você achar mais fácil de usar!

