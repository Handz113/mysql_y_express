import db from '../db.js';

const SELECT_PRODUCTOS = `
  SELECT
    p.id,
    p.nombre,
    p.precio,
    p.categoria_id,
    c.nombre AS categoria
  FROM productos p
  LEFT JOIN categorias c ON p.categoria_id = c.id
`;

function validarProducto(body) {
  const nombre = typeof body?.nombre === 'string' ? body.nombre.trim() : '';
  const precio = Number(body?.precio);
  const categoriaRaw = body?.categoria_id;
  const categoria_id =
    categoriaRaw === '' || categoriaRaw === null || categoriaRaw === undefined
      ? null
      : Number(categoriaRaw);

  if (!nombre) {
    return { error: 'El nombre es obligatorio' };
  }
  if (Number.isNaN(precio) || precio < 0) {
    return { error: 'El precio debe ser un número mayor o igual a 0' };
  }
  if (categoria_id !== null && (!Number.isInteger(categoria_id) || categoria_id <= 0)) {
    return { error: 'categoria_id debe ser un entero positivo o null' };
  }

  return { nombre, precio, categoria_id };
}

export const getCategorias = async (req, res) => {
  const [categorias] = await db.query(
    'SELECT id, nombre FROM categorias ORDER BY id'
  );
  res.json(categorias);
};

export const getAll = async (req, res) => {
  const [productos] = await db.query(`${SELECT_PRODUCTOS} ORDER BY p.id`);
  res.json(productos);
};

export const getOne = async (req, res) => {
  const { id } = req.params;
  const [rows] = await db.query(
    `${SELECT_PRODUCTOS} WHERE p.id = ?`,
    [id]
  );
  const producto = rows.at(0);

  if (!producto) {
    return res.status(404).json({
      error: 'Producto no encontrado',
    });
  }

  res.json(producto);
};

export const create = async (req, res) => {
  const datos = validarProducto(req.body);
  if (datos.error) {
    return res.status(400).json({ error: datos.error });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO productos (nombre, precio, categoria_id) VALUES (?, ?, ?)',
      [datos.nombre, datos.precio, datos.categoria_id]
    );

    const [rows] = await db.query(
      `${SELECT_PRODUCTOS} WHERE p.id = ?`,
      [result.insertId]
    );

    res.status(201).json(rows.at(0));
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({
        error: 'La categoría indicada no existe',
      });
    }
    throw err;
  }
};

export const update = async (req, res) => {
  const datos = validarProducto(req.body);
  if (datos.error) {
    return res.status(400).json({ error: datos.error });
  }

  try {
    const [result] = await db.query(
      'UPDATE productos SET nombre = ?, precio = ?, categoria_id = ? WHERE id = ?',
      [datos.nombre, datos.precio, datos.categoria_id, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        error: 'Producto no encontrado',
      });
    }

    const [rows] = await db.query(
      `${SELECT_PRODUCTOS} WHERE p.id = ?`,
      [req.params.id]
    );

    res.json({
      actualizado: true,
      producto: rows.at(0),
    });
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({
        error: 'La categoría indicada no existe',
      });
    }
    throw err;
  }
};

export const remove = async (req, res) => {
  const [result] = await db.query(
    'DELETE FROM productos WHERE id = ?',
    [req.params.id]
  );

  if (result.affectedRows === 0) {
    return res.status(404).json({
      error: 'Producto no encontrado',
    });
  }

  res.status(204).end();
};
