# 💼 Gestão de Sócias — Jheniffer & Mirlene

Sistema de controle financeiro entre duas sócias com dashboard e balança de participação.

---

## 🚀 Setup Firebase (5 minutos)

### 1. Criar projeto Firebase
1. Acesse [console.firebase.google.com](https://console.firebase.google.com)
2. Clique em **"Adicionar projeto"**
3. Dê um nome (ex: `socias-app`) e siga os passos

### 2. Ativar Firestore
1. No menu lateral: **Build → Firestore Database**
2. Clique **"Criar banco de dados"**
3. Escolha **"Iniciar no modo de teste"** (ajustar regras depois)
4. Escolha a região `southamerica-east1`

### 3. Obter credenciais
1. No menu: **⚙️ Configurações do projeto**
2. Em **"Seus apps"**, clique em **"Adicionar app"** → ícone **Web `</>`**
3. Registre o app com qualquer apelido
4. Copie o objeto `firebaseConfig`

### 4. Colar no projeto
Abra `src/firebase.js` e substitua as credenciais:

```js
const firebaseConfig = {
  apiKey: "sua-key-aqui",
  authDomain: "seu-projeto.firebaseapp.com",
  projectId: "seu-projeto-id",
  storageBucket: "seu-projeto.appspot.com",
  messagingSenderId: "123456",
  appId: "1:123:web:abc"
};
```

---

## 🛠️ Rodar localmente

```bash
npm install
npm start
```

---

## ☁️ Deploy no Vercel

1. Faça push do projeto para um repositório GitHub
2. Acesse [vercel.com](https://vercel.com) e conecte o repositório
3. O Vercel vai detectar automaticamente como Create React App
4. Clique em **Deploy** — pronto!

> 💡 Dica: Adicione as variáveis do Firebase como **Environment Variables** no Vercel para maior segurança.

---

## 📊 Como usar

| Categoria | Efeito na balança |
|-----------|-------------------|
| **Investimento** | Aumenta participação da sócia |
| **Venda** | Aumenta participação da sócia |
| **Gasto Operacional** | Diminui participação da sócia |
| **Retirada** | Diminui participação da sócia |

A **balança visual** no topo mostra em tempo real o percentual de participação de cada sócia com base no saldo total de cada uma.
