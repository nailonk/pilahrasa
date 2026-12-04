import express from 'express';

const app = express();
const PORT = 3000;

app.get('/', (req, res) => {
  res.send('Server Running');
});

app.listen(PORT, () => {
  console.log(`Server aktif di http://localhost:${PORT}`);
});