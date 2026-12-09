# CRUD de Productos con Express y MySQL

Ejercicio práctico basado en la estructura de **Semana 8**: API REST con Express + MySQL (`mysql2/promise`), pool de conexiones, variables de entorno con `dotenv`, consultas parametrizadas con placeholders `?` e interfaz web para probar el CRUD de la tabla `productos` relacionada con `categorias`.

## Requisitos

- **Node.js** v18 o superior
- **MySQL** corriendo en `localhost:3306` (por ejemplo, MySQL Server, XAMPP o Laragon)

## 1. Instalación

Abre una terminal en la carpeta del proyecto e instala las dependencias:

```powershell
cd "C:\Users\Juanm\OneDrive\Documents\Universidad\Semestre 7\Servicios_Web\mysql_y_express"
npm install
```

## 2. Base de datos

Crea la base de datos, las tablas `categorias` y `productos`, y carga los datos iniciales ejecutando el archivo `database.sql` en MySQL Workbench, phpMyAdmin o desde la consola de MySQL:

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

## 3. Configuración de conexión (`.env`)

Revisa el archivo `.env` en la raíz del proyecto y ajusta tus credenciales de MySQL si son distintas:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password
DB_NAME=tec_web
PORT=3000
```

> Puedes tomar `.env.example` como plantilla si necesitas recrear el archivo `.env`.

## 4. Ejecutar el servidor

En modo desarrollo (se reinicia automáticamente al guardar cambios):

```powershell
npm run dev
```

O en modo normal:

```powershell
npm start
```

Deberías ver en consola:

```text
API lista en http://localhost:3000
```

## 5. Endpoints disponibles

| Método | Ruta | Descripción | Respuesta esperada |
|--------|------|-------------|--------------------|
| `GET` | `/categorias` | Lista todas las categorías disponibles | `200 OK` + JSON |
| `GET` | `/productos` | Lista todos los productos (incluye nombre de categoría) | `200 OK` + JSON |
| `GET` | `/productos/:id` | Obtiene un producto por su ID | `200 OK` · `404 Not Found` |
| `POST` | `/productos` | Crea un nuevo producto | `201 Created` · `400 Bad Request` |
| `PUT` | `/productos/:id` | Actualiza un producto existente | `200 OK` · `400` · `404` |
| `DELETE` | `/productos/:id` | Elimina un producto por su ID | `204 No Content` · `404` |

## 6. Cómo probar el funcionamiento

### Opción A: Desde el navegador (interfaz visual)

1. Con el servidor encendido, abre `http://localhost:3000`.
2. Verifica que aparezcan los 5 productos iniciales (`Café`, `Refresco`, `Papas`, `Galletas`, `Flan`) con su precio y su categoría.
3. **Crear:** llena el formulario (por ejemplo: Nombre `Pastel`, Precio `45.50`, Categoría `Postres`) y haz clic en **Crear**.
4. **Editar:** haz clic en **Editar** en cualquier producto, modifica sus datos y presiona **Actualizar** (o **Cancelar** para limpiar el formulario).
5. **Borrar:** haz clic en **Borrar** sobre el producto que creaste y comprueba que desaparezca de la lista.

### Opción B: Desde PowerShell (terminal de Windows)

Con el servidor corriendo en otra terminal, ejecuta los siguientes comandos paso a paso:

1. **Listar todos los productos (`GET /productos`):**

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/productos" -Method GET
```

2. **Consultar un producto por ID (`GET /productos/1`):**

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/productos/1" -Method GET
```

3. **Crear un nuevo producto (`POST /productos`):**

```powershell
$nuevo = @{
  nombre = "Pastel de Chocolate"
  precio = 48.50
  categoria_id = 3
} | ConvertTo-Json

$creado = Invoke-RestMethod -Uri "http://localhost:3000/productos" -Method POST -ContentType "application/json" -Body $nuevo
$creado
```

4. **Actualizar el producto creado (`PUT /productos/:id`):**

```powershell
$actualizado = @{
  nombre = "Pastel de Chocolate Grande"
  precio = 55.00
  categoria_id = 3
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/productos/$($creado.id)" -Method PUT -ContentType "application/json" -Body $actualizado
```

5. **Eliminar el producto creado (`DELETE /productos/:id`):**

```powershell
Invoke-WebRequest -Uri "http://localhost:3000/productos/$($creado.id)" -Method DELETE | Select-Object StatusCode
```

*(Debe responder `StatusCode: 204`.)*

6. **Probar validaciones y manejo de errores:**

- **ID inexistente (`404`):**
  ```powershell
  curl.exe -i http://localhost:3000/productos/9999
  ```
- **Categoría inexistente (`400` por llave foránea):**
  ```powershell
  curl.exe -i -X POST http://localhost:3000/productos -H "Content-Type: application/json" -d "{\"nombre\":\"Jugo\",\"precio\":22,\"categoria_id\":999}"
  ```
- **Precio negativo o nombre vacío (`400`):**
  ```powershell
  curl.exe -i -X POST http://localhost:3000/productos -H "Content-Type: application/json" -d "{\"nombre\":\"\",\"precio\":-5,\"categoria_id\":1}"
  ```

### Opción C: Con Postman, Insomnia o Thunder Client

1. Crea una petición a `http://localhost:3000/productos`.
2. Para `POST` y `PUT`, selecciona **Body -> raw -> JSON** y envía un objeto con esta estructura:

```json
{
  "nombre": "Té Helado",
  "precio": 28.00,
  "categoria_id": 1
}
```

> `categoria_id` es opcional (`null` si el producto no tiene categoría) o debe corresponder a un `id` existente en la tabla `categorias` (`1` Bebidas, `2` Snacks, `3` Postres).

## Estructura del proyecto

```text
mysql_y_express/
├─ index.js                        # Punto de entrada de Express
├─ db.js                           # Pool de conexiones a MySQL con dotenv
├─ database.sql                    # Script SQL para crear BD, tablas y datos iniciales
├─ .env                            # Credenciales locales de MySQL y puerto
├─ .env.example                    # Plantilla de variables de entorno
├─ package.json                    # Dependencias y scripts
├─ README.md                       # Instrucciones de instalación y pruebas
├─ controllers/
│  └─ productos.controller.js      # Lógica del CRUD con placeholders ?
├─ routes/
│  └─ productos.routes.js          # Definición de rutas (/productos y /categorias)
└─ public/
   └─ index.html                   # Interfaz web para probar el CRUD
```
