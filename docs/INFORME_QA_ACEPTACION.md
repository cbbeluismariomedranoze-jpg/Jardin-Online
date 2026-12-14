# Jardín Online — Informe QA y aceptación

**Producto:** Jardín Online  
**Versión candidata de referencia:** v1.0.0-rc.1  
**Versión final objetivo:** v1.0.0  
**Fecha de cierre:** pendiente de ejecución final  
**Responsable:** desarrollador del proyecto

## 1. Objetivo

Validar la instalación, inicio de sesión, catálogo, compras, persistencia MySQL, control de stock, gestión de pedidos y la posibilidad de que otro usuario ejecute el sistema siguiendo la documentación.

## 2. Evidencia de implementación revisada

En la rama `main` se revisaron `servidor.js`, `package.json`, `database/schema.sql`, las páginas `public/index.html`, `public/login.html`, `public/registro.html` y `public/vendedor.html`. El servidor incluye rutas de catálogo, registro, inicio de sesión, sesión, pedidos y gestión de pedidos del Vendedor.

## 3. Pruebas reportadas en la versión local

Las siguientes pruebas fueron reportadas previamente por el desarrollador durante la ejecución local. Antes de la entrega final, adjuntar capturas fechadas para conservar evidencia verificable.

| ID | Prueba | Resultado reportado | Evidencia a adjuntar |
|---|---|---|---|
| QA-01 | Iniciar el servidor | Se mostró `MySQL conectado correctamente` y el servidor local en `http://localhost:3000`. | Captura de terminal. |
| QA-02 | Registrar e iniciar sesión | Se creó una cuenta Cliente y se pudo acceder al sistema. | Captura sin mostrar contraseña. |
| QA-03 | Crear categoría | Se agregó la categoría de prueba `Plantas ornamentales`. | Captura del panel local y registro en BD. |
| QA-04 | Crear producto | Se agregó `Suculenta de prueba`. | Captura del formulario y lista. |
| QA-05 | Mostrar producto en catálogo | La planta de prueba apareció en el catálogo público. | Captura del catálogo. |
| QA-06 | Realizar compra | La compra de la planta se completó. | Captura del pedido. |
| QA-07 | Consultar pedido | Se mostró el pedido reciente, su detalle y en el panel de pedidos. | Capturas de detalle y panel. |
| QA-08 | Verificar stock | El stock disminuyó después de aceptar la compra. | Capturas o consulta MySQL antes y después. |

**Importante:** estas son pruebas reportadas desde la copia local. No demuestran por sí solas que las mismas funciones estén en la rama pública actual. La revisión del repositorio detectó que el código de administración local todavía debe sincronizarse con GitHub.

## 4. Casos pendientes de ejecutar o documentar para la versión final

| ID | Prueba | Resultado esperado | Estado |
|---|---|---|---|
| QA-09 | Clonar el repositorio en una carpeta limpia | Se obtiene el código completo y se puede instalar. | Pendiente |
| QA-10 | Crear la base desde `database/schema.sql` | La base `jardin_online` y sus cinco tablas se crean sin error. | Pendiente de repetir |
| QA-11 | Registro con campos vacíos | El servidor rechaza la solicitud con HTTP 400. | Pendiente |
| QA-12 | Contraseña con menos de 8 caracteres | El registro se rechaza con HTTP 400. | Pendiente |
| QA-13 | Inicio de sesión incorrecto | No se crea una sesión y se devuelve HTTP 401. | Pendiente |
| QA-14 | Crear pedido sin sesión de Cliente | La operación se rechaza con HTTP 403. | Pendiente |
| QA-15 | Carrito vacío o cantidades no válidas | La operación se rechaza con HTTP 400. | Pendiente |
| QA-16 | Stock insuficiente | El pedido se rechaza y no se confirma una compra parcial. | Pendiente |
| QA-17 | Pedido válido | Se guardan cabecera y detalles, y el stock se descuenta correctamente. | Pendiente de repetir con captura |
| QA-18 | Vendedor consulta y actualiza pedidos | El acceso solo se permite al rol Vendedor y las transiciones válidas funcionan. | Pendiente |
| QA-19 | Acceso a funciones administrativas | La versión final publicada contiene el panel y las rutas que fueron probadas localmente. | Pendiente de repetir las pruebas de aceptación y adjuntar evidencias reales tras la sincronización con main (commit bb3a7ae) |
| QA-20 | Cancelar pedido y restaurar stock | El estado y las existencias quedan consistentes. | Pendiente; no declarar aprobado |
| QA-21 | Prueba en otro equipo | Un compañero instala y ejecuta el producto siguiendo la guía. | Pendiente |
| QA-22 | Pruebas automatizadas | Hay una suite real y el comando de prueba termina correctamente. | Pendiente; el script actual es marcador |

## 5. Defectos y limitaciones

Registrar los problemas como GitHub Issues y enlazarlos en esta tabla.

| Problema | Prioridad | Estado |
|---|---|---|
| La copia local con panel de Administración no coincide completamente con el código de `main`. | Alta | Pendiente de sincronización |
| El script `npm test` no ejecuta pruebas; es un marcador. | Media | Pendiente |
| El comportamiento de cancelación y devolución de stock requiere prueba. | Media | Pendiente |
| La configuración de HTTPS y sesiones de producción debe revisarse antes de despliegue público. | Media | Pendiente |

## 6. Criterios de aceptación final

- [ ] La versión de GitHub coincide con la versión local que se demostrará.
- [ ] El repositorio se instala en una carpeta limpia.
- [ ] La base se crea con el script publicado.
- [ ] El registro y el inicio de sesión funcionan.
- [ ] El catálogo muestra los datos de MySQL.
- [ ] La compra registra pedido y detalles y descuenta stock correctamente.
- [ ] El panel de Vendedor y el panel de Administración incluidos en el alcance están probados.
- [ ] Las limitaciones conocidas se registran en Issues.
- [ ] Se agregan capturas reales y no se marcan como aprobadas las pruebas no ejecutadas.
- [ ] La guía permite que otra persona instale y utilice el producto.

## 7. Conclusión

**Estado del informe:** pruebas locales principales reportadas como satisfactorias, pero la aceptación final queda pendiente de sincronizar la versión del panel de Administración con GitHub, repetir los casos críticos y añadir capturas verificables. No declarar la versión `v1.0.0` como estable hasta completar estos pasos.
