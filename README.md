# CRUD de Productos — Express + MySQL

API REST para gestionar el CRUD de la tabla `productos` relacionada mediante llave foránea con `categorias`, construida con **Express**, **MySQL** (`mysql2/promise`) y consultas parametrizadas (`?`).

## Tecnologías

- Node.js (ES Modules)
- Express 5
- MySQL + `mysql2` (pool de conexiones)
- `dotenv` para variables de entorno

## Requisitos previos

- Node.js v18 o superior
- Servidor MySQL en ejecución (`localhost:3306`)

## Instalación y configuración

1. Clona el repositorio e instala las dependencias:

```bash
npm install
```

2. Crea la base de datos, las tablas y los datos iniciales ejecutando `database.sql` en MySQL:

```sql
CREATE DATABASE IF NOT EXISTS tec_web
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE tec_web;

CREATE TABLE IF NOT EXISTS categorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  precio DECIMAL(10,2) NOT NULL,
  categoria_id INT,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

INSERT INTO categorias (nombre) VALUES
  ('Bebidas'),
  ('Snacks'),
  ('Postres');

INSERT INTO productos (nombre, precio, categoria_id) VALUES
  ('Café', 35.00, 1),
  ('Refresco', 25.00, 1),
  ('Papas', 20.00, 2),
  ('Galletas', 18.00, 2),
  ('Flan', 30.00, 3);
```

3. Crea tu archivo `.env` a partir de `.env.example` con tus credenciales locales:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=tec_web
PORT=3000
```

4. Inicia el servidor:

```bash
# Modo desarrollo (auto-recarga)
npm run dev

# Modo normal
npm start
```

La API quedará disponible en `http://localhost:3000`.

## Endpoints

| Método | Ruta | Descripción | Respuestas |
|--------|------|-------------|------------|
| `GET` | `/categorias` | Lista todas las categorías | `200 OK` |
| `GET` | `/productos` | Lista todos los productos con su categoría | `200 OK` |
| `GET` | `/productos/:id` | Obtiene un producto por ID | `200 OK` · `404 Not Found` |
| `POST` | `/productos` | Crea un nuevo producto | `201 Created` · `400 Bad Request` |
| `PUT` | `/productos/:id` | Actualiza un producto existente | `200 OK` · `400` · `404` |
| `DELETE` | `/productos/:id` | Elimina un producto por ID | `204 No Content` · `404` |

### Ejemplo de cuerpo JSON (`POST` / `PUT`)

```json
{
  "nombre": "Té Helado",
  "precio": 28.00,
  "categoria_id": 1
}
```

> `categoria_id` puede ser `null` o un `id` válido existente en la tabla `categorias`.

## Estructura del proyecto

```text
.
├─ index.js                        # Punto de entrada del servidor Express
├─ db.js                           # Pool de conexiones a MySQL
├─ database.sql                    # Script SQL (BD, tablas y datos iniciales)
├─ .env.example                    # Plantilla de variables de entorno
├─ package.json                    # Dependencias y scripts
├─ controllers/
│  └─ productos.controller.js      # Controlador CRUD con placeholders ?
├─ routes/
│  └─ productos.routes.js          # Rutas de /productos y /categorias
```
