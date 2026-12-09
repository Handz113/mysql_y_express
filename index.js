import 'dotenv/config';
import express from 'express';
import productosRouter from './routes/productos.routes.js';

const app = express();

app.use(express.json());
app.use(express.static('public'));

app.use(productosRouter);

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido en el cuerpo de la petición' });
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`API lista en http://localhost:${port}`);
});
