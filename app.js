const express = require('express');
const app = express();
const port = 3000;

function getSecret(source) {
    let secret;
    if (source === 'env') {
        secret = process.env.API_KEY;
    } else if (source === 'config') {
        const config = require('./config.json');
        secret = config.apiKey;
    } else if (source === 'encrypted') {
        const fs = require('fs');
        const decrypted = JSON.parse(fs.readFileSync('./secrets.decrypted.json', 'utf8'));
        secret = decrypted.apiKey;
    } else if (source === 'vault') {
        const vault = require('node-vault')({ apiVersion: 'v1', endpoint: 'http://127.0.0.1:8200' });
        vault.token = process.env.VAULT_TOKEN;
        return vault.read('secret/data/api').then(res => res.data.data.apiKey);
    }
    return secret;
}

app.get('/test', async (req, res) => {
    const source = req.query.source;
    let secret;

    if (source === 'vault') {
        try {
            secret = await getSecret(source);
        } catch (err) {
            return res.status(500).send('Vault error: ' + err.message);
        }
    } else {
        secret = getSecret(source);
    }

    if (secret === 'superapikey123') {
        res.send('App connected successfully with secret!');
    } else {
        res.status(401).send('Invalid secret');
    }
});

app.listen(port, () => console.log(`App running at http://localhost:${port}`));
