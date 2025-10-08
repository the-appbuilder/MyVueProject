const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'books.json');

app.use(bodyParser.json());
app.use(express.static(__dirname));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'My first Vue page.html'));
});

function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// GET all
app.get('/api/books', (req, res) => {
  res.json(readData());
});


app.put('/api/books/:title', (req, res) => {
  const title = decodeURIComponent(req.params.title || '');
  if (!title) return res.status(400).json({ error: 'Invalid title' });
  const books = readData();
  const idx = books.findIndex(b => b.title.toLowerCase() === title.toLowerCase());
  if (idx === -1) return res.status(404).json({ error: 'Not found' });

  const incoming = Object.assign({}, req.body);
  // accept genre or Genre
  if (incoming.Genre && !incoming.genre) incoming.genre = incoming.Genre;
  const { title: newTitle, author, genre, year } = incoming;
  if (!newTitle || !author || !genre || year === undefined) {
    return res.status(400).json({ error: 'Missing required fields: title, author, genre, year' });
  }
  const yearNum = Number(year);
  if (!Number.isInteger(yearNum) || yearNum <= 0) {
    return res.status(400).json({ error: 'Year must be a positive integer' });
  }

  const updated = Object.assign({}, books[idx], { title: newTitle, author, genre, year: yearNum });
  books.splice(idx, 1, updated);
  writeData(books);
  res.json(updated);
});

// DELETE by title
app.delete('/api/books/:title', (req, res) => {
  const title = decodeURIComponent(req.params.title || '');
  if (!title) return res.status(400).json({ error: 'Invalid title' });
  let books = readData();
  const origLen = books.length;
  books = books.filter(b => b.title.toLowerCase() !== title.toLowerCase());
  if (books.length === origLen) return res.status(404).json({ error: 'Not found' });
  writeData(books);
  res.json({ success: true });
});

app.listen(PORT, () => console.log(`API server listening on http://localhost:${PORT}`));
