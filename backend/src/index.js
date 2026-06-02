const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const seed = require('./seed');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api', routes);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Listening on http://0.0.0.0:${PORT}`);
  seed().catch((err) => console.error('Seed failed:', err.message));
});