# Jardín Online 🌿

Sistema web para consultar y vender plantas ornamentales, administrar el catálogo, registrar pedidos y mantener la información persistida en MySQL.

> **Entrega ABC Final Product Release:** el repositorio ya tiene una Release Candidate `v1.0.0-rc.1`. Antes de publicar `v1.0.0`, hay que sincronizar la versión local del panel de Administración con `main`, ejecutar las pruebas finales y guardar las evidencias reales.

## 1. Propuesta de valor

Jardín Online centraliza la consulta de plantas, los precios, la disponibilidad y el seguimiento de pedidos. Reduce el manejo manual de la información de productos y permite registrar compras en una base de datos.

## 2. Actores

- **Cliente:** se registra, inicia sesión, consulta el catálogo y realiza pedidos.
- **Vendedor:** consulta pedidos, actualiza estados permitidos y revisa un reporte básico.
- **Administrador:** actor definido en el proyecto para administrar productos, categorías e inventario. La versión local usada en la demostración fue reportada con estas funciones; debe comprobarse que su implementación esté publicada y sincronizada en este repositorio antes de la entrega final.

## 3. Funcionalidades identificadas en el código de GitHub

- Catálogo de productos con categoría y disponibilidad.
- Registro de Cliente con validaciones y hash de contraseña.
- Inicio de sesión con sesiones.
- Registro de pedidos y detalles.
- Validación de stock y descuento de existencias dentro de una transacción MySQL.
- Consulta de pedidos, cambio de estados permitidos y reporte básico para el Vendedor.

## 4. Tecnologías

- HTML, CSS y JavaScript.
- Node.js y Express.
- MySQL 8.0.
- `mysql2/promise`, `bcryptjs`, `express-session` y `dotenv`.
- Visual Studio Code.

## 5. Requisitos

- Node.js y npm.
- MySQL 8.0.
- MySQL Workbench o herramienta equivalente.
- Navegador web moderno.

## 6. Instalación y ejecución local

Desde la raíz del repositorio, donde están `package.json` y `servidor.js`:

1. Crear la base de datos ejecutando [`database/schema.sql`](database/schema.sql) en MySQL.
2. Copiar `.env.example` a `.env`.
3. Configurar en `.env` los valores locales de `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT` y `SESSION_SECRET`.
4. Instalar dependencias:
   ```bash
   npm install
   ```
5. Iniciar el servidor:
   ```bash
   npm start
   ```
   En PowerShell de Windows, si la política bloquea `npm.ps1`, se puede usar `npm.cmd install` y `npm.cmd start`.
6. Abrir [http://localhost:3000](http://localhost:3000).

No publicar el archivo `.env` ni contraseñas reales.

## 7. Documentación

- [Engineering Review](ENGINEERING_REVIEW.md)
- [Arquitectura](docs/arquitectura.md)
- [Modelo de datos](docs/modelo-de-datos.md)
- [Manual de instalación y ejecución](docs/manuales/instalacion-y-ejecucion.md)
- [Manual de usuario](docs/manuales/GUIA_USUARIO.md)
- [Manual técnico y despliegue](docs/manuales/GUIA_TECNICA_DESPLIEGUE.md)
- [Informe QA y aceptación](docs/INFORME_QA_ACEPTACION.md)
- [Informe de aportes individuales](docs/INFORME_APORTES_INDIVIDUALES.md)
- [Pruebas manuales](tests/README.md)
- [Seguridad](SECURITY.md)

## 8. Estado de pruebas y limitaciones

La carpeta `tests/` contiene una lista de verificación manual. El script `npm test` de `package.json` todavía es un marcador y no ejecuta una suite automatizada real.

El desarrollador reportó pruebas locales satisfactorias de registro, catálogo, compra, consulta de pedidos y actualización de stock, así como la creación de una categoría y un producto desde el panel de Administración. Es necesario conservar capturas reales y comprobar que el código correspondiente esté sincronizado con `main`.

Limitaciones pendientes de revisar antes de la versión estable:

- Sincronizar el panel y las rutas de Administración de la versión local con el repositorio.
- Ejecutar pruebas de aceptación en un clon limpio y guardar las capturas.
- Verificar cancelación de pedidos y posible restitución de stock.
- Preparar HTTPS y configuración de sesiones adecuada antes de un despliegue público.
- Sustituir el marcador `npm test` por pruebas automatizadas o documentar explícitamente la validación manual.

## 9. Releases

- [Release Candidate `v1.0.0-rc.1`](https://github.com/cbbeluismariomedranoze-jpg/Jardin-Online/releases/tag/v1.0.0-rc.1)
- La versión final `v1.0.0` se publicará cuando se hayan completado las pruebas, las evidencias y la sincronización del código.

## 10. Seguridad

No subir `.env`, contraseñas, tokens, datos personales ni respaldos de bases de datos con información real. La configuración de ejemplo contiene valores ficticios.
