const path = require('path');
const express = require('express');
const { sendToSupport } = require('./support');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

app.post('/contact', (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const message = (req.body.message || '').trim();

    // Spam check 1: honeypot. Real people never see this field.
  const website = (req.body.hp_extra || '').trim();
  if (website) {
    console.log('Dropped spam: honeypot was filled in');
    return res.json({ ok: true });
  }

  // Spam check 2: timing. Nobody fills in the form in under 3 seconds.
  const loadedAt = Number(req.body.loadedAt);
  const secondsTaken = (Date.now() - loadedAt) / 1000;
  if (!loadedAt || secondsTaken < 3) {
    console.log(`Dropped spam: sent after ${secondsTaken} seconds`);
    return res.json({ ok: true });
  }

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, email and message.' });
  }

  sendToSupport({ name, email, message });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});
