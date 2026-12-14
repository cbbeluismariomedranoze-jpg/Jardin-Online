# Informe de aportes individuales — Jardín Online

**Estudiante:** Luis Mario Medrano Zeballos  
**Proyecto:** Jardín Online  
**Entrega:** ABC Final Product Release — Hito 5

## 1. Responsabilidad general

El proyecto está identificado en el repositorio como desarrollado individualmente. Los aportes abarcan análisis y diseño, desarrollo de la aplicación web, integración con MySQL, verificación funcional local y preparación de documentación técnica para facilitar su uso y mantenimiento.

## 2. Aportes técnicos del sistema

Las siguientes funciones se identifican en el código publicado en GitHub:

- Servidor Express y conexión con MySQL mediante un pool de conexiones.
- Registro de clientes con validación de campos y hash de contraseña mediante bcrypt.
- Inicio de sesión y gestión de sesión.
- Consulta del catálogo con una consulta SQL que relaciona productos y categorías.
- Registro de pedidos mediante consultas parametrizadas y transacción MySQL.
- Validación de cantidades y disponibilidad de stock.
- Consulta y actualización de estados de pedidos por el rol Vendedor.
- Esquema relacional con claves foráneas y restricciones de integridad.

## 3. Evidencia directa del código

- [Servidor y rutas API — `servidor.js`](../servidor.js)
- [Esquema MySQL — `database/schema.sql`](../database/schema.sql)
- [Página de catálogo](../public/index.html)
- [Página de inicio de sesión](../public/login.html)
- [Página de registro](../public/registro.html)
- [Interfaz del Vendedor](../public/vendedor.html)

## 4. Evidencia de commits

Los siguientes enlaces muestran commits existentes del repositorio relacionados con la preparación y documentación de la entrega:

- [Estandarización del repositorio y documentación](https://github.com/cbbeluismariomedranoze-jpg/Jardin-Online/commit/ecb9cbfd71888e0a7cd466f632c3e4c46a65645d)
- [Engineering Review](https://github.com/cbbeluismariomedranoze-jpg/Jardin-Online/commit/d8f72291b0d96576811adae0a335fbeca32f5be1)
- [Preparación de la Release Candidate y README](https://github.com/cbbeluismariomedranoze-jpg/Jardin-Online/commit/29c46dbf02c1e899dc17b7e34ae9e380fb044785)
- [Manual de usuario](https://github.com/cbbeluismariomedranoze-jpg/Jardin-Online/commit/d20c1c10e4c6a5f2b3902d361a216f554835d222)
- [Manual técnico y de despliegue](https://github.com/cbbeluismariomedranoze-jpg/Jardin-Online/commit/e3b89dffe2508b74cefbe3d0272eff8be72bca51)
- [Informe QA y aceptación](https://github.com/cbbeluismariomedranoze-jpg/Jardin-Online/commit/3b6466bbb1dd0e3dcd848c262184da3cdc112afd)
- [README actualizado para la entrega final](https://github.com/cbbeluismariomedranoze-jpg/Jardin-Online/commit/c30ac7fc137175bebd15795c941bcf244be5b903)

## 5. Pruebas locales reportadas

Durante la demostración local, el desarrollador reportó que el servidor conectó con MySQL, se registró un usuario, se agregó una categoría y un producto de prueba, el producto apareció en el catálogo, se completó una compra y se observó la disminución del stock. También se revisó el pedido desde el panel de administración.

Estas pruebas deben respaldarse con capturas reales. El panel de Administración se sincronizó con la rama `main` mediante el commit `bb3a7ae`. Todavía deben repetirse las pruebas de aceptación y conservarse las evidencias para respaldar la entrega.
## 6. Trabajo pendiente para el cierre

- Repetir las pruebas de aceptación del panel de Administración y documentar los resultados con evidencias reales.
- Ejecutar las pruebas de aceptación desde un clon limpio.
- Guardar capturas reales en la documentación.
- Registrar y resolver los Issues pendientes.
- Publicar la Release final `v1.0.0` cuando la versión esté validada.
