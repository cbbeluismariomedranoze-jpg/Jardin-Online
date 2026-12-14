# Jardín Online — Manual técnico y de despliegue

## 1. Resumen técnico

Jardín Online es una aplicación web implementada con HTML, CSS y JavaScript en el cliente, Node.js y Express en el servidor y MySQL como base de datos. La conexión se realiza mediante `mysql2/promise`; las contraseñas se procesan con `bcryptjs`; las sesiones se gestionan con `express-session`; y `dotenv` carga variables de configuración.

## 2. Estructura comprobada en GitHub

| Ruta | Responsabilidad |
|---|---|
| `package.json` | Dependencias y comando de inicio `npm start`. |
| `servidor.js` | Servidor Express, conexión MySQL, sesiones, validaciones y rutas API. |
| `public/index.html` | Catálogo público. |
| `public/login.html` | Formulario de inicio de sesión. |
| `public/registro.html` | Formulario de registro. |
| `public/vendedor.html` | Interfaz para gestión de pedidos por Vendedor. |
| `database/schema.sql` | Creación de base de datos y tablas. |
| `.env.example` | Plantilla de variables, sin credenciales reales. |
| `docs/arquitectura.md` | Descripción de arquitectura y flujo de compra. |
| `docs/modelo-de-datos.md` | Tablas y relaciones. |

## 3. Arquitectura

1. **Presentación:** páginas HTML, estilos y JavaScript en `public/`.
2. **Aplicación/API:** Express valida las peticiones, aplica permisos y reglas de negocio.
3. **Datos:** MySQL guarda usuarios, categorías, productos, pedidos y detalles.

## 4. Endpoints identificados en el código de `main`

| Método | Ruta | Función |
|---|---|---|
| GET | `/api/productos` | Lista productos junto con la categoría. |
| POST | `/api/registro` | Valida los campos, aplica hash de contraseña y crea un Cliente. |
| POST | `/api/login` | Valida credenciales y crea una sesión. |
| GET | `/api/mi-sesion` | Devuelve la sesión activa. |
| POST | `/api/pedidos` | Registra el pedido, los detalles y descuenta stock dentro de una transacción. |
| GET | `/api/vendedor/pedidos` | Consulta pedidos para el rol Vendedor. |
| PATCH | `/api/vendedor/pedidos/:id/estado` | Cambia el estado permitido de un pedido. |
| GET | `/api/vendedor/reporte` | Devuelve un resumen de pedidos y ventas entregadas. |

Las rutas se protegen comprobando el rol de la sesión en el servidor. El pedido usa consultas parametrizadas, valida identificadores y cantidades, bloquea las filas de producto durante la comprobación de stock y utiliza transacciones.

## 5. Modelo de datos

El script `database/schema.sql` crea la base `jardin_online` y cinco tablas:

- `usuarios`: nombre, correo único, hash de contraseña, rol y estado activo.
- `categorias`: nombre y descripción.
- `productos`: nombre, descripción, precio, stock, imagen y categoría.
- `pedidos`: cliente, vendedor opcional, fecha y estado.
- `detalle_pedido`: pedido, producto, cantidad y precio unitario.

El esquema declara claves primarias, relaciones mediante claves foráneas y restricciones para cantidades positivas, precios no negativos y stock no negativo.

## 6. Instalación

### Requisitos
- Node.js y npm.
- MySQL 8.0.
- MySQL Workbench u otra herramienta compatible para ejecutar el esquema.
- Navegador moderno.

### Pasos
1. Clonar el repositorio:
   ```bash
   git clone https://github.com/cbbeluismariomedranoze-jpg/Jardin-Online.git
   cd Jardin-Online
   ```
2. Ejecutar `database/schema.sql` en MySQL para crear la base y las tablas.
3. Copiar `.env.example` como `.env` y configurar las variables locales:
   ```dotenv
   DB_HOST=localhost
   DB_USER=tu_usuario_mysql
   DB_PASSWORD=tu_contrasena_mysql
   DB_NAME=jardin_online
   DB_PORT=3306
   SESSION_SECRET=reemplazar_por_un_secreto_largo_y_aleatorio
   ```
   Estos son valores de ejemplo; nunca subir credenciales reales.
4. Instalar dependencias:
   ```bash
   npm install
   ```
5. Iniciar:
   ```bash
   npm start
   ```
6. Abrir `http://localhost:3000`.

En Windows PowerShell puede usarse `npm.cmd install` y `npm.cmd start` si la política de ejecución bloquea el script `npm.ps1`.

## 7. Seguridad y despliegue

- Mantener `.env` fuera de GitHub.
- Usar contraseñas de base de datos con privilegios mínimos.
- No registrar ni mostrar contraseñas ni hashes en los mensajes de error.
- Antes de un despliegue público, configurar HTTPS y almacenamiento de sesiones apropiado para producción.
- Configurar `SESSION_SECRET` con un valor aleatorio y privado.
- Revisar el manejo de cancelaciones de pedidos y restauración de stock antes de habilitar ese flujo.
- Antes de desplegar la versión final, completar las pruebas de aceptación del panel de Administración, verificar su funcionamiento y guardar evidencias reales. El código del panel se sincronizó con la rama `main` mediante el commit `bb3a7ae`.

## 8. Compilación / artefacto

Es una aplicación Node.js, por lo que no requiere compilarse a un ejecutable de escritorio. Se instala con `npm install` y se inicia con `npm start`. La entrega debe incluir el repositorio, el esquema SQL, el archivo de ejemplo de entorno y la documentación.

## 9. Limitaciones conocidas de la versión de GitHub revisada

- El script `test` de `package.json` es un marcador que termina con error; no hay una suite automatizada configurada.
- `tests/README.md` contiene una lista de pruebas manuales propuestas, no resultados ejecutados.
- La versión de `main` revisada tiene páginas para catálogo, login, registro y Vendedor; el panel de Administración y sus rutas no están presentes en los archivos publicados revisados, aunque sí se reportaron pruebas de esa función en la copia local.
- El flujo de cancelación y devolución de stock requiere verificación.
- El despliegue con HTTPS y configuración de sesiones de producción requiere preparación adicional.
