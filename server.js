import express from "express";
import dotenv from "dotenv";
import fetch from "node-fetch";
import path from "path";

dotenv.config();
const app = express();
const __dirname = path.resolve();

app.use(express.static("public"));

// ---------------------- GOOGLE LOGIN ----------------------
app.get("/auth/google", (req, res) => {
  const redirect = 
    "https://accounts.google.com/o/oauth2/v2/auth?" +
    new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      redirect_uri: process.env.GOOGLE_REDIRECT,
      response_type: "code",
      scope: "email profile",
      access_type: "offline"
    });

  res.redirect(redirect);
});

app.get("/auth/google/callback", async (req, res) => {
  const code = req.query.code;

  // EXCHANGE TOKEN
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_REDIRECT,
      grant_type: "authorization_code",
      code
    })
  });

  const tokenData = await tokenRes.json();
  const accessToken = tokenData.access_token;

  // GET USER INFO
  const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  const user = await userRes.json();

  res.send(`
    <h1>Google Login Correcto</h1>
    <p>Nombre: ${user.name}</p>
    <p>Email: ${user.email}</p>
    <img src="${user.picture}" width="120">
  `);
});

// ---------------------- DISCORD LOGIN ----------------------
app.get("/auth/discord", (req, res) => {
  const redirect =
    "https://discord.com/api/oauth2/authorize?" +
    new URLSearchParams({
      client_id: process.env.DISCORD_CLIENT_ID,
      redirect_uri: process.env.DISCORD_REDIRECT,
      response_type: "code",
      scope: "identify email"
    });

  res.redirect(redirect);
});

app.get("/auth/discord/callback", async (req, res) => {
  const code = req.query.code;

  const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.DISCORD_CLIENT_ID,
      client_secret: process.env.DISCORD_CLIENT_SECRET,
      grant_type: "authorization_code",
      redirect_uri: process.env.DISCORD_REDIRECT,
      code,
      scope: "identify email"
    })
  });

  const tokenData = await tokenRes.json();
  const accessToken = tokenData.access_token;

  const userRes = await fetch("https://discord.com/api/users/@me", {
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  const user = await userRes.json();

  res.send(`
    <h1>Discord Login Correcto</h1>
    <p>Usuario: ${user.username}</p>
    <p>ID: ${user.id}</p>
    <img src="https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png" width="120">
  `);
});

// ---------------------- RUN SERVER ----------------------
const port = process.env.PORT || 3000;
app.listen(port, () => console.log("Servidor corriendo en puerto " + port));
