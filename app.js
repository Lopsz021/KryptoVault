const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const path = require('path');
const mysql = require('mysql2/promise');
const app = express();
const PORT = 3000;
const dotenv = require('dotenv');

require('dotenv').config();
const porta = process.env.PORTA;
console.log(`Aplicação rodando na ${porta}`);

app.use(session({
  secret: process.env.API_KEY,
  resave: false,
  saveUninitialized: true
}));
app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'login.html'));
});

app.use(express.static('src', {
    index:false
}));

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: process.env.DB_PORT
});

app.post('/criar', async (req, res) => {
  const{email, senha} = req.body;

  //Validação de campos
  if (!email || !senha) {
    return res.status(400).send('Prencha todos os campos !');
  }

  try {

    const [usuarios] = await db.execute
    ('SELECT * FROM USUARIO WHERE EMAIL = ?',
        [email]
    )

    if(usuarios.length > 0) {
        return res.status(400).send('Email já cadastrado !');
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    await db.execute
    ('INSERT INTO USUARIO(EMAIL, SENHA, RESETTOKEN, RESETTOKENEXPIRA)VALUES(?, ?, NULL, NULL)',
        [email, senhaHash]
    );

    res.send('Conta criada com sucesso !!!');

  } catch (error) {
    console.error(error)
    return res.status(500).send('Erro ao criar conta !')
  }
  });






  // ================== Login ==========================

app.post("/login", async (req, res) => {
  const {email, senha} = req.body;

  try {
    const [usuarios] = await db.execute
    ('SELECT * FROM USUARIO WHERE EMAIL = ?',
    [email]
    );

    if(usuarios.length === 0) {
      return res.status(400).send("Usuário não encontrado !");
    }

    const usuario = usuarios[0];

    const senhaCorreta = await bcrypt.compare(senha, usuario.SENHA);

    if (!senhaCorreta) {
      return res.status(400).send("Senha Incorreta !");
    }

    req.session.usuario = {
        ID: usuario.ID,
        EMAIL: usuario.EMAIL
    };

    res.redirect("/landing-page.html");

  } catch (error) {
    console.error(error)
    return res.status(500).send("Erro no login !");
  }
});
































app.listen(PORT, ()=> console.log(`Servidor rodando em http://localhost:${PORT}`));