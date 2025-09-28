// server.js - My English British (Render-ready)
// WARNING: This file contains your Hugging Face API key embedded as requested.
const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');
const path = require('path');
const app = express();
app.use(cors());
app.use(express.json());

const HF_API = process.env.HF_API_KEY || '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';
const MODEL = 'vennify/t5-base-grammar-correction';

app.post('/api/correct', async (req, res) => {
  const { text } = req.body;
  if(!text) return res.status(400).json({ error: 'missing text' });
  try {
    const prompt = `Correct this to British English and give a short conversational reply:\n\nText: "${text.replace(/"/g, '\\"')}"\n\nReturn JSON:\n{\n  "corrected": "...",\n  "reply": "..."\n}`;
    const resp = await fetch(`https://api-inference.huggingface.co/models/${MODEL}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${HF_API}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ inputs: prompt, options: { wait_for_model: true } }),
    });
    const json = await resp.json();
    const outText = Array.isArray(json) && json[0] && json[0].generated_text ? json[0].generated_text : (json.generated_text || (typeof json === 'string' ? json : JSON.stringify(json)));
    try {
      const jstart = outText.indexOf('{');
      const j = outText.slice(jstart);
      const parsed = JSON.parse(j);
      return res.json(parsed);
    } catch (e) {
      return res.json({ corrected: outText, reply: "Thanks — let's keep practising!" });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error' });
  }
});

// Serve frontend static files
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));
app.get('/', (req,res)=> res.sendFile(path.join(frontendPath,'index.html')));

const port = process.env.PORT || 3000;
app.listen(port, ()=> console.log('Server listening on', port));
