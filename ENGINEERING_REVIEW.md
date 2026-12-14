# ENGINEERING REVIEW — JARDÍN ONLINE

**Bootcamp:** ABC: Software Engineering Bootcamp 2026  
**Jornada:** 01 — Engineering Review  
**Fecha de referencia:** 30/11/2026  
**Producto:** Jardín Online — sistema web de venta de plantas ornamentales  
**Tecnologías identificadas:** HTML, CSS, JavaScript, Node.js, Express, MySQL 8.0, \`mysql2/promise\`, \`bcryptjs\`, \`express-session\` y \`dotenv\`.  
**Estado:** evaluación preliminar del repositorio. Las pruebas manuales locales reportadas por el desarrollador deben conservar evidencias actualizadas.

---

## Resumen ejecutivo

Jardín Online permite consultar un catálogo de plantas y registrar pedidos con sus detalles. El servidor está implementado con Node.js y Express y utiliza MySQL para guardar usuarios, categorías, productos, pedidos y detalles de pedido.

En la revisión del repositorio GitHub se identifican rutas para catálogo, registro, inicio de sesión, pedidos y gestión de pedidos por vendedor. La copia local más reciente utilizada para la demostración también fue probada con funciones administrativas de productos y categorías; antes de la entrega debe verificarse que esa versión actualizada esté sincronizada con la rama principal del repositorio.

# MISIÓN 01 — Technical Assessment

## Cinco fragmentos reales de código

### 1. Lógica de programación: validación del registro

**Ubicación:** \`servidor.js\`, ruta \`POST /api/registro\`.

\`\`\`javascript
if (!nombre || !correo || !contrasena) {
    return res.status(400).json({
        mensaje: 'Completa todos los campos'
    });
}
\`\`\`

**Qué hace:** verifica que los campos obligatorios estén presentes antes de insertar un usuario.

**Importancia:** evita registrar cuentas incompletas y devuelve una respuesta comprensible a la interfaz.

### 2. Colecciones: consolidación de productos del carrito

**Ubicación:** \`servidor.js\`, ruta \`POST /api/pedidos\`.

\`\`\`javascript
const resumen = new Map();

for (const item of items) {
    const id = Number(item.id_producto);
    const cantidad = Number(item.cantidad);
    const nuevaCantidad = (resumen.get(id) || 0) + cantidad;
    resumen.set(id, nuevaCantidad);
}
\`\`\`

**Qué hace:** usa un \`Map\` para consolidar las cantidades de productos del carrito por identificador, evitando tratar repetidamente el mismo producto como elementos independientes.

**Importancia:** permite validar y procesar correctamente los artículos antes de registrar el pedido.

### 3. Manejo de contraseñas: hash seguro

**Ubicación:** \`servidor.js\`, ruta \`POST /api/registro\`.

\`\`\`javascript
const contrasenaHash = await bcrypt.hash(contrasena, 12);
\`\`\`

**Qué hace:** calcula un hash de la contraseña antes de guardar la cuenta. La tabla almacena \`contrasena_hash\`, no la contraseña en texto plano.

**Importancia:** reduce la exposición de credenciales si se accede indebidamente a los registros de usuarios.

### 4. Formularios y eventos de la interfaz web

**Ubicación:** páginas HTML y JavaScript del directorio \`public/\` (por ejemplo, registro, inicio de sesión y catálogo).

**Qué hace:** los formularios reciben datos del usuario y el JavaScript de la interfaz envía solicitudes HTTP a las rutas del servidor.

**Importancia:** conecta las acciones del cliente con las operaciones de registro, inicio de sesión, consulta del catálogo y compra.

**Nota de alcance:** Windows Forms no aplica a Jardín Online, porque es una aplicación web; aquí se utilizan formularios HTML y eventos JavaScript. Adjuntar una captura del formulario real y su manejador de evento en la versión entregada.

### 5. Integración de JavaScript con MySQL

**Ubicación:** \`servidor.js\`, configuración de conexión y ruta \`GET /api/productos\`.

\`\`\`javascript
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT || 3306)
});
\`\`\`

Ejemplo de consulta del catálogo:

\`\`\`sql
SELECT
    p.id_producto,
    p.nombre,
    p.descripcion,
    p.precio,
    p.stock,
    c.nombre AS categoria
FROM productos p
LEFT JOIN categorias c
    ON p.id_categoria = c.id_categoria;
\`\`\`

**Qué hace:** configura un pool de conexiones a MySQL con variables de entorno y consulta los productos junto con el nombre de su categoría.

**Importancia:** permite que la página muestre información persistida en la base de datos y no únicamente datos estáticos.

## Resultado de la misión 1

| Conocimiento | Estado | Evidencia sugerida |
|---|---|---|
| Lógica de programación | Implementado | Validación de registro y de datos del carrito |
| Arreglos o colecciones | Implementado | Código de \`Map\` al procesar el carrito |
| Programación orientada a objetos | No es un patrón central identificado en el servidor revisado | Registrar como mejora opcional si el equipo requiere clases de dominio; no afirmar que existe sin evidencia |
| Formularios y eventos Windows Forms | No aplica a la arquitectura web | Mostrar formularios HTML y eventos JavaScript reales |
| Integración con base de datos | Implementado | Mensaje de conexión, consulta del catálogo y registros de pedidos en MySQL |

# MISIÓN 02 — Database Assessment

## Tablas identificadas

El esquema \`database/schema.sql\` define cinco tablas: \`usuarios\`, \`categorias\`, \`productos\`, \`pedidos\` y \`detalle_pedido\`.

**Convenciones:** Sí = operación identificada en la versión del repositorio revisada; Pendiente = no se identificó una ruta o debe probarse; N/A = no corresponde como operación independiente en el flujo actual. La matriz debe actualizarse si la versión local y la de GitHub difieren.

| Tabla | Create | Read | Update | Delete | Observaciones |
|---|---|---|---|---|---|
| \`usuarios\` | Sí | Sí | Pendiente | N/A / pendiente | Registro e inicio de sesión implementados. No se identificó en la versión revisada una ruta general para editar o borrar usuarios. |
| \`categorias\` | Pendiente en la versión GitHub revisada | Sí, relacionada al catálogo | Pendiente en la versión GitHub revisada | Pendiente | El esquema existe; las funciones administrativas probadas en la copia local deben sincronizarse y verificarse en el repositorio. |
| \`productos\` | Pendiente en la versión GitHub revisada | Sí | Pendiente en la versión GitHub revisada | Pendiente | El catálogo consulta productos y categorías. La copia local más reciente fue probada con CRUD de productos; confirmar que ese código está publicado. |
| \`pedidos\` | Sí | Sí | Sí, estado por vendedor | Pendiente | La compra crea un pedido y el vendedor puede actualizar su estado. |
| \`detalle_pedido\` | Sí | Sí, asociado a los pedidos | Pendiente / no necesario en flujo actual | N/A / dependiente del pedido | Los detalles se insertan al registrar la compra; no se identificó edición independiente de un detalle ya confirmado. |

## Pruebas de base de datos

Ejecutar en MySQL Workbench, en el entorno de demostración:

\`\`\`sql
USE jardin_online;

SHOW TABLES;

SELECT * FROM usuarios;
SELECT * FROM categorias;
SELECT * FROM productos;
SELECT * FROM pedidos;
SELECT * FROM detalle_pedido;
\`\`\`

Para comprobar pedidos con sus clientes:

\`\`\`sql
SELECT
    p.id_pedido,
    u.nombre AS cliente,
    u.correo,
    p.fecha_pedido,
    p.estado
FROM pedidos p
JOIN usuarios u
    ON u.id_usuario = p.id_cliente
ORDER BY p.id_pedido DESC;
\`\`\`

Para consultar el detalle de una compra:

\`\`\`sql
SELECT
    d.id_pedido,
    pr.nombre AS producto,
    d.cantidad,
    d.precio_unitario
FROM detalle_pedido d
JOIN productos pr
    ON pr.id_producto = d.id_producto
ORDER BY d.id_pedido DESC;
\`\`\`

## Prueba prioritaria: registrar usuario y compra

1. Iniciar MySQL y ejecutar Jardín Online; conservar una captura del mensaje de conexión exitosa.
2. Registrar un usuario de prueba desde la web.
3. Ejecutar \`SELECT id_usuario, nombre, correo, rol FROM usuarios;\` y comprobar que aparece el nuevo usuario. No mostrar ni compartir hashes de contraseñas.
4. Iniciar sesión con ese cliente, añadir un producto disponible y realizar una compra de prueba.
5. Ejecutar \`SELECT * FROM pedidos ORDER BY id_pedido DESC;\` y \`SELECT * FROM detalle_pedido ORDER BY id_detalle DESC;\`.
6. Comprobar que el pedido tiene su detalle correspondiente y que el stock del producto disminuyó cuando la compra fue aceptada, de acuerdo con el flujo probado.
7. Revisar el pedido desde la interfaz y guardar capturas del resultado.

**Resultado de ejecución:** completar con fecha, datos de prueba y capturas después de repetir los pasos en la versión que se presentará.

## Mejoras pendientes de base de datos

- Sincronizar en GitHub la versión local que se demostró, especialmente las funciones de Administración, categorías y CRUD si todavía no aparecen en la rama principal.
- Añadir pruebas automatizadas para registro, inicio de sesión, creación de pedidos, actualización de stock y errores de integridad.
- Definir una estrategia de transacciones y recuperación para que una compra no deje el pedido, sus detalles y el stock en estados inconsistentes si una operación falla.
- Añadir validaciones de cantidades, precios y stock tanto en el servidor como mediante restricciones de la base de datos.
- Mantener contraseñas con hash; nunca guardar ni publicar contraseñas en texto plano.
- Usar un usuario de base de datos con privilegios mínimos, contraseñas fuertes y secretos fuera del repositorio.
- Revisar copias de seguridad, restauración y registros de errores antes de un despliegue real.

# MISIÓN 03 — Infrastructure Request

## Solicitud preliminar para Jardín Online

**Objetivo:** alojar la aplicación web y su base de datos para una demostración de bajo tráfico. La estimación no representa una configuración de producción autorizada.

### Componentes que necesitan instalarse

- Servidor web/aplicación: código Node.js, Express, archivos estáticos de \`public/\` y dependencias instaladas desde \`package.json\`.
- Base de datos: MySQL 8.0 con la base \`jardin_online\`, creada mediante \`database/schema.sql\`.
- Configuración de entorno: variables \`DB_HOST\`, \`DB_USER\`, \`DB_PASSWORD\`, \`DB_NAME\`, \`DB_PORT\` y \`SESSION_SECRET\`.
- Navegador web para los usuarios; no requiere instalar la aplicación cliente en cada equipo.

### Sistema operativo y software

- Sistema operativo sugerido: Ubuntu Server 24.04 LTS o una versión soportada por la infraestructura institucional.
- Runtime: Node.js 18 o superior, según la documentación del proyecto; elegir una versión LTS soportada y probar compatibilidad antes del despliegue.
- Servidor de aplicación: Express con las dependencias declaradas en \`package.json\`.
- Base de datos: MySQL 8.0.
- Servidor HTTP/HTTPS: proxy inverso institucional (por ejemplo, Nginx) y certificado TLS para acceso seguro.

### Recursos iniciales solicitados

| Recurso | Estimación inicial | Justificación |
|---|---:|---|
| vCPU | 2 | Tráfico pequeño, consultas del catálogo y operaciones de pedidos. |
| RAM | 2–4 GB | Node.js, proceso de aplicación y servicios básicos. |
| Almacenamiento | 20–30 GB SSD | Sistema operativo, código, base de datos, logs y margen para copias de seguridad pequeñas. |

Se recomienda separar la base de datos del servidor web si aumenta el tráfico o si las políticas institucionales lo exigen. La estimación debe revisarse con métricas y pruebas de carga.

### Conectividad y seguridad

- Los usuarios acceden desde el navegador mediante HTTPS al servidor web.
- El servidor de aplicación se conecta a MySQL por una red privada; el puerto 3306 no debe quedar abierto a Internet.
- Configurar las variables de entorno de forma segura; no subir \`.env\` al repositorio.
- Usar TLS, cookies de sesión seguras en HTTPS, permisos mínimos y una política de actualización de dependencias.
- Definir backups automáticos, retención y prueba de restauración.
- La versión actual está documentada para ejecución local en \`http://localhost:3000\`; el despliegue requiere configuración adicional de dominio, HTTPS, procesos y monitorización.

## Evidencias que se deben adjuntar

- Captura de MySQL Workbench mostrando las cinco tablas.
- Captura de un usuario de prueba registrado (sin contraseñas ni hashes).
- Capturas de un pedido y sus detalles consultados desde SQL.
- Captura del catálogo y del pedido desde la interfaz.
- Captura del mensaje de conexión y de la versión de Node.js/MySQL instalada.
- Si la versión local tiene CRUD administrativo que no aparece en GitHub, sincronizar el código antes de usar esa evidencia para afirmar que el repositorio lo contiene.

## Conclusión

Jardín Online integra una aplicación web Node.js/Express con MySQL y dispone de estructura relacional para usuarios, catálogo, pedidos y detalles de compra. Las pruebas manuales locales reportadas incluyen registro, compra y actualización de stock. La prioridad para el review es adjuntar evidencias repetibles, comprobar que la rama principal contiene la versión realmente demostrada y documentar las operaciones pendientes sin confundir funciones diseñadas con funciones publicadas y verificadas.

La solicitud de infraestructura es preliminar y queda sujeta a revisión y autorización del docente.
