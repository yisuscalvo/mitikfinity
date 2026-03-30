const { WebcastPushConnection } = require('tiktok-live-connector');
const admin = require('firebase-admin');
const express = require('express');
const cors = require('cors');

const serviceAccount = require("./serviceAccountKey.json");
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "AQUÍ_VA_TU_URL_DE_FIREBASE" 
});
const db = admin.database();

const app = express();
app.use(cors());

app.get('/connect', (req, res) => {
    const user = req.query.user;
    if (!user) return res.send('Falta usuario');

    let tiktok = new WebcastPushConnection(user);
    tiktok.connect().then(() => {
        res.send(`Conectado a ${user}`);
    }).catch(err => res.send('Error'));

    tiktok.on('chat', data => {
        db.ref(`users/${user}/chats`).push({ user: data.uniqueId, msg: data.comment, time: Date.now() });
    });

    tiktok.on('gift', data => {
        db.ref(`users/${user}/gifts`).push({ user: data.uniqueId, gift: data.giftName, time: Date.now() });
    });
});

app.listen(process.env.PORT || 3000);