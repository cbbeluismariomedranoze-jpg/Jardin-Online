# Jardín Online — Manual de usuario

**Producto:** Jardín Online  
**Tipo:** Aplicación web para catálogo y venta de plantas ornamentales  
**Versión documental:** preparación para ABC Final Product Release

## 1. ¿Para qué sirve?

Jardín Online permite consultar plantas ornamentales, ver precios y disponibilidad, registrar una cuenta, iniciar sesión y realizar pedidos. El sistema conserva la información en MySQL. El proyecto define tres actores: Cliente, Vendedor y Administrador.

## 2. Requisitos para usarlo

- Navegador web moderno.
- Servidor Node.js/npm ejecutándose.
- Base de datos MySQL 8.0 activa y configurada.
- Para instalar o mantener el sistema: acceso al repositorio GitHub y a la carpeta del proyecto.

## 3. Iniciar el sistema en el equipo de desarrollo

1. Abre Visual Studio Code y abre la carpeta del proyecto.
2. Abre una terminal en la carpeta raíz donde se encuentran `package.json` y `servidor.js`.
3. Comprueba que exista el archivo local `.env`. No lo publiques en GitHub.
4. Si es la primera ejecución, instala dependencias con `npm install`.
5. Ejecuta `npm start`. En Windows, si PowerShell bloquea `npm.ps1`, se puede usar `npm.cmd start`.
6. Comprueba que la consola muestre `MySQL conectado correctamente` y `Servidor iniciado en http://localhost:3000`.
7. Abre http://localhost:3000 en el navegador.
8. Para detener el servidor, vuelve a la terminal y presiona **Ctrl+C**.

## 4. Uso como Cliente

1. Abre la página de Jardín Online.
2. Consulta el catálogo de plantas y sus precios y disponibilidad.
3. Selecciona las plantas que deseas comprar y revisa el carrito.
4. Si aún no tienes cuenta, abre el formulario de registro y completa los campos obligatorios.
5. Inicia sesión con tu correo y contraseña.
6. Confirma el pedido desde el carrito.
7. Revisa el mensaje de confirmación y el identificador del pedido cuando se muestre.
8. En una compra correcta, el servidor registra el pedido y sus detalles y descuenta el stock de los productos comprados.

**Importante:** el servidor publicado requiere una sesión de Cliente para crear pedidos. Si la sesión no está activa, vuelve a iniciar sesión.

## 5. Uso como Vendedor

La versión del repositorio contiene una interfaz de Vendedor. El usuario con rol Vendedor puede consultar pedidos, avanzar su estado de pendiente a confirmado y de confirmado a entregado, y consultar un reporte resumido. Estas acciones requieren una sesión autenticada con rol `vendedor`.

## 6. Uso del panel de Administración

Durante las pruebas de la versión local del desarrollador se reportó el uso del panel de Administración para crear categorías y productos, verlos en el catálogo y consultar pedidos. **Antes de usar este manual como guía de aceptación, comprueba que esa versión local esté sincronizada con la rama `main` de GitHub**: la versión de código revisada en el repositorio no contiene todavía todas las rutas y páginas de administración descritas en las pruebas locales.

## 7. Solución de problemas

| Problema | Comprobación o solución |
|---|---|
| El servidor no inicia | Ejecutar los comandos desde la carpeta que contiene `package.json` y `servidor.js`. |
| Error de conexión MySQL | Revisar que MySQL esté activo y que `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` y `DB_PORT` sean correctos en `.env`. |
| Página no disponible | Confirmar que la consola indique el puerto 3000 y abrir `http://localhost:3000`. |
| No permite comprar | Iniciar sesión como Cliente, comprobar que el carrito tenga artículos y que haya stock suficiente. |
| Correo ya registrado | Iniciar sesión con la cuenta existente o usar un correo de prueba distinto. |
| No se actualiza el stock | Verificar el pedido, la respuesta del servidor y el registro del producto en MySQL. |

## 8. Capturas reales para completar el manual

Añadir capturas tomadas del sistema ejecutándose, sin mostrar contraseñas ni datos personales innecesarios:

1. Página principal y catálogo de plantas.
2. Registro e inicio de sesión.
3. Catálogo con la planta de prueba visible.
4. Compra confirmada y detalle del pedido.
5. Panel de Vendedor con pedidos, si aplica.
6. Panel de Administración y alta de producto/categoría, solo cuando la versión que se muestra esté sincronizada con el repositorio.
7. Registro de MySQL mostrando el stock antes y después de una compra, ocultando datos personales.

No se incluyen capturas simuladas en este documento.
