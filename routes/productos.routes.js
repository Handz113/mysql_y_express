import { Router } from 'express';
import {
  getCategorias,
  getAll,
  getOne,
  create,
  update,
  remove,
} from '../controllers/productos.controller.js';

const router = Router();

router.get('/categorias', getCategorias);

router.get('/productos', getAll);
router.get('/productos/:id', getOne);
router.post('/productos', create);
router.put('/productos/:id', update);
router.delete('/productos/:id', remove);

export default router;
