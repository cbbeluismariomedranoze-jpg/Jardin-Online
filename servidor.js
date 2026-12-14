
require('dotenv').config();

const express = require('express');
const mysql = require('mysql2/promise');

const bcrypt = require('bcryptjs');
const session = require('express-session');

const app = express();

app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 2
    }
}));

app.use(express.static('public'));
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT || 3306)
});



app.get('/api/productos', async (req, res) => {
    try {
        const [productos] = await db.query(`
            SELECT
                p.id_producto,
                p.nombre,
                p.descripcion,
                p.precio,
                p.stock,
                c.nombre AS categoria
            FROM productos p
            LEFT JOIN categorias c
            ON p.id_categoria = c.id_categoria
        `);

        res.json(productos);
    } catch (error) {
        console.error('Error al consultar productos:', error.message);
        res.status(500).json({
            mensaje: 'Error al obtener productos'
        });
    }
});

app.post('/api/registro', async (req, res) => {
    try {
        const { nombre, correo, contrasena } = req.body;

        if (!nombre || !correo || !contrasena) {
            return res.status(400).json({
                mensaje: 'Completa todos los campos'
            });
        }

        if (contrasena.length < 8) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 8 caracteres'
            });
        }

        const contrasenaHash = await bcrypt.hash(contrasena, 12);

        await db.execute(
            `INSERT INTO usuarios
            (nombre, correo, contrasena_hash, rol)
            VALUES (?, ?, ?, 'cliente')`,
            [nombre, correo, contrasenaHash]
        );

        res.status(201).json({
            mensaje: 'Cliente registrado correctamente'
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'El correo ya está registrado'
            });
        }

        console.error(error);
        res.status(500).json({
            mensaje: 'Error al registrar cliente'
        });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { correo, contrasena } = req.body || {};

        if (typeof correo !== 'string' ||
            typeof contrasena !== 'string' ||
            !correo.trim() || !contrasena) {
            return res.status(400).json({
                mensaje: 'Completa todos los campos'
            });
        }

        const [usuarios] = await db.execute(
            'SELECT * FROM usuarios WHERE correo = ? LIMIT 1',
            [correo.trim()]
        );

        const usuario = usuarios[0];

        if (!usuario || !usuario.activo ||
            !(await bcrypt.compare(
                contrasena,
                usuario.contrasena_hash
            ))) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        req.session.usuario = {
            id: usuario.id_usuario,
            nombre: usuario.nombre,
            rol: usuario.rol
        };

        res.json({
            mensaje: 'Inicio de sesión correcto',
            usuario: {
                nombre: usuario.nombre,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al iniciar sesión'
        });
    }
});

app.get('/api/mi-sesion', (req, res) => {
    if (!req.session.usuario) {
        return res.status(401).json({
            mensaje: 'No has iniciado sesión'
        });
    }

    res.json({
        mensaje: 'Sesión activa',
        usuario: req.session.usuario
    });
});

app.post('/api/pedidos', async (req, res) => {
    const usuario = req.session?.usuario;

    if (!usuario || usuario.rol !== 'cliente') {
        return res.status(403).json({
            mensaje: 'Debes iniciar sesión como cliente'
        });
    }

    const items = req.body?.items;

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            mensaje: 'El carrito está vacío'
        });
    }

    const resumen = new Map();

    for (const item of items) {
        const id = Number(item.id_producto);
        const cantidad = Number(item.cantidad);

        if (!Number.isSafeInteger(id) || id <= 0 ||
            !Number.isSafeInteger(cantidad) || cantidad <= 0) {
            return res.status(400).json({
                mensaje: 'Datos del carrito no válidos'
            });
        }

        const nuevaCantidad =
            (resumen.get(id) || 0) + cantidad;

        if (!Number.isSafeInteger(nuevaCantidad)) {
            return res.status(400).json({
                mensaje: 'Cantidad no válida'
            });
        }

        resumen.set(id, nuevaCantidad);
    }

    let conexion;

    try {
        conexion = await db.getConnection();
        await conexion.beginTransaction();

        const [pedido] = await conexion.execute(
            `INSERT INTO pedidos (id_cliente, estado)
             VALUES (?, 'pendiente')`,
            [usuario.id]
        );

        let total = 0;

        const productosOrdenados =
            [...resumen].sort((a, b) => a[0] - b[0]);

        for (const [idProducto, cantidad] of productosOrdenados) {
            const [filas] = await conexion.execute(
                `SELECT precio, stock FROM productos
                 WHERE id_producto = ? FOR UPDATE`,
                [idProducto]
            );

            if (!filas.length || filas[0].stock < cantidad) {
                await conexion.rollback();

                return res.status(409).json({
                    mensaje: 'Producto inexistente o stock insuficiente'
                });
            }

            const precio = Number(filas[0].precio);

            await conexion.execute(
                `INSERT INTO detalle_pedido
                (id_pedido, id_producto, cantidad, precio_unitario)
                VALUES (?, ?, ?, ?)`,
                [pedido.insertId, idProducto, cantidad, precio]
            );

            await conexion.execute(
                `UPDATE productos
                 SET stock = stock - ?
                 WHERE id_producto = ?`,
                [cantidad, idProducto]
            );

            total += precio * cantidad;
        }

        await conexion.commit();

        res.status(201).json({
            mensaje: 'Pedido registrado correctamente',
            id_pedido: pedido.insertId,
            total: Number(total.toFixed(2))
        });

    } catch (error) {
        if (conexion) await conexion.rollback();

        console.error('Error al registrar pedido:', error);

        res.status(500).json({
            mensaje: 'No se pudo registrar el pedido'
        });
    } finally {
        if (conexion) conexion.release();
    }
});

app.get('/api/vendedor/pedidos', async (req, res) => {

    if (!req.session?.usuario ||
        req.session.usuario.rol !== 'vendedor') {
        return res.status(403).json({
            mensaje: 'Acceso exclusivo para vendedores'
        });
    }

    try {
        const [pedidos] = await db.query(`
            SELECT
                p.id_pedido,
                u.nombre AS cliente,
                p.fecha_pedido,
                p.estado,
                COALESCE(
                    SUM(d.cantidad * d.precio_unitario),
                    0
                ) AS total
            FROM pedidos p
            INNER JOIN usuarios u
                ON p.id_cliente = u.id_usuario
            LEFT JOIN detalle_pedido d
                ON p.id_pedido = d.id_pedido
            GROUP BY
                p.id_pedido,
                u.nombre,
                p.fecha_pedido,
                p.estado
            ORDER BY p.id_pedido DESC
        `);

        res.json(pedidos);

    } catch (error) {
        console.error('Error al consultar pedidos:', error);

        res.status(500).json({
            mensaje: 'Error al obtener los pedidos'
        });
    }
});

app.patch('/api/vendedor/pedidos/:id/estado', async (req, res) => {

    const usuario = req.session?.usuario;

    if (!usuario || usuario.rol !== 'vendedor') {
        return res.status(403).json({
            mensaje: 'Acceso exclusivo para vendedores'
        });
    }

    const idPedido = Number(req.params.id);
    const nuevoEstado = req.body?.estado;

    const transiciones = {
        confirmado: 'pendiente',
        entregado: 'confirmado'
    };

    if (!Number.isSafeInteger(idPedido) || idPedido <= 0 ||
        !Object.hasOwn(transiciones, nuevoEstado)) {
        return res.status(400).json({
            mensaje: 'Pedido o estado no válido'
        });
    }

    try {
        const [resultado] = await db.execute(
            `UPDATE pedidos
             SET estado = ?, id_vendedor = ?
             WHERE id_pedido = ? AND estado = ?`,
            [
                nuevoEstado,
                usuario.id,
                idPedido,
                transiciones[nuevoEstado]
            ]
        );

        if (resultado.affectedRows === 0) {
            return res.status(409).json({
                mensaje: 'El pedido no existe o no está en el estado requerido'
            });
        }

        res.json({
            mensaje: 'Estado actualizado correctamente',
            id_pedido: idPedido,
            estado: nuevoEstado
        });

    } catch (error) {
        console.error('Error al actualizar pedido:', error);

        res.status(500).json({
            mensaje: 'No se pudo actualizar el pedido'
        });
    }
});

app.get('/api/vendedor/reporte', async (req, res) => {
    const usuario = req.session?.usuario;

    if (!usuario || usuario.rol !== 'vendedor') {
        return res.status(403).json({
            mensaje: 'Acceso exclusivo para vendedores'
        });
    }

    try {
        const [filas] = await db.query(`
            SELECT
                COUNT(DISTINCT p.id_pedido) AS total_pedidos,

                COUNT(DISTINCT CASE
                    WHEN p.estado = 'pendiente'
                    THEN p.id_pedido
                END) AS pendientes,

                COUNT(DISTINCT CASE
                    WHEN p.estado = 'entregado'
                    THEN p.id_pedido
                END) AS entregados,

                COALESCE(SUM(
                    CASE
                        WHEN p.estado = 'entregado'
                        THEN d.cantidad * d.precio_unitario
                        ELSE 0
                    END
                ), 0) AS total_ventas

            FROM pedidos p
            LEFT JOIN detalle_pedido d
                ON p.id_pedido = d.id_pedido
        `);

        res.json(filas[0]);

    } catch (error) {
        console.error('Error al generar reporte:', error);

        res.status(500).json({
            mensaje: 'Error al generar reporte'
        });
    }
});



// ==================== ADMINISTRACIÓN ====================
function exigirRol(rol) {
    return (req, res, next) => {
        if (!req.session?.usuario) {
            return res.status(401).json({ mensaje: 'Inicia sesión para continuar.' });
        }
        if (req.session.usuario.rol !== rol) {
            return res.status(403).json({ mensaje: 'No tienes permiso para acceder a esta función.' });
        }
        next();
    };
}

app.get('/admin', (req, res) => {
    if (!req.session?.usuario || req.session.usuario.rol !== 'administrador') {
        return res.redirect('/login.html');
    }
    res.sendFile(require('path').join(__dirname, 'public', 'admin.html'));
});

app.post('/api/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) return res.status(500).json({ mensaje: 'No se pudo cerrar la sesión.' });
        res.clearCookie('connect.sid');
        res.json({ mensaje: 'Sesión cerrada correctamente.' });
    });
});

app.get('/api/admin/resumen', exigirRol('administrador'), async (req, res) => {
    try {
        const [[productos]] = await db.query('SELECT COUNT(*) AS total FROM productos');
        const [[categorias]] = await db.query('SELECT COUNT(*) AS total FROM categorias');
        const [[clientes]] = await db.query("SELECT COUNT(*) AS total FROM usuarios WHERE rol = 'cliente'");
        const [[pedidos]] = await db.query("SELECT COUNT(*) AS total FROM pedidos");
        const [[ventas]] = await db.query(`
            SELECT COALESCE(SUM(d.cantidad * d.precio_unitario), 0) AS total
            FROM pedidos p
            JOIN detalle_pedido d ON d.id_pedido = p.id_pedido
            WHERE p.estado = 'entregado'
        `);
        const [[bajoStock]] = await db.query('SELECT COUNT(*) AS total FROM productos WHERE stock <= 5');
        res.json({
            productos: productos.total,
            categorias: categorias.total,
            clientes: clientes.total,
            pedidos: pedidos.total,
            ventas: Number(ventas.total || 0),
            bajoStock: bajoStock.total
        });
    } catch (error) {
        console.error('Resumen administrador:', error.message);
        res.status(500).json({ mensaje: 'No se pudo cargar el resumen. Comprueba que las tablas tengan la estructura del proyecto.' });
    }
});

app.get('/api/admin/productos', exigirRol('administrador'), async (req, res) => {
    try {
        const [filas] = await db.query(`
            SELECT p.id_producto, p.nombre, p.descripcion, p.precio, p.stock,
                   p.id_categoria, c.nombre AS categoria
            FROM productos p LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
            ORDER BY p.id_producto DESC
        `);
        res.json(filas);
    } catch (error) {
        console.error('Admin productos:', error.message);
        res.status(500).json({ mensaje: 'No se pudieron consultar los productos.' });
    }
});

app.get('/api/admin/categorias', exigirRol('administrador'), async (req, res) => {
    try {
        const [filas] = await db.query('SELECT id_categoria, nombre FROM categorias ORDER BY nombre');
        res.json(filas);
    } catch (error) {
        console.error('Admin categorías:', error.message);
        res.status(500).json({ mensaje: 'No se pudieron consultar las categorías.' });
    }
});

app.post('/api/admin/productos', exigirRol('administrador'), async (req, res) => {
    const { nombre, descripcion = '', precio, stock, id_categoria } = req.body || {};
    const precioNum = Number(precio), stockNum = Number(stock), categoriaNum = Number(id_categoria);
    if (typeof nombre !== 'string' || !nombre.trim() || !Number.isFinite(precioNum) || precioNum < 0 ||
        !Number.isSafeInteger(stockNum) || stockNum < 0 ||
        !Number.isSafeInteger(categoriaNum) || categoriaNum <= 0) {
        return res.status(400).json({ mensaje: 'Completa el nombre, un precio válido, stock y categoría.' });
    }
    try {
        const [resultado] = await db.execute(
            'INSERT INTO productos (nombre, descripcion, precio, stock, id_categoria) VALUES (?, ?, ?, ?, ?)',
            [nombre.trim(), String(descripcion).trim(), precioNum, stockNum, categoriaNum]
        );
        res.status(201).json({ mensaje: 'Producto registrado correctamente.', id_producto: resultado.insertId });
    } catch (error) {
        console.error('Crear producto:', error.message);
        res.status(500).json({ mensaje: 'No se pudo registrar el producto. Comprueba la categoría seleccionada.' });
    }
});

app.put('/api/admin/productos/:id', exigirRol('administrador'), async (req, res) => {
    const id = Number(req.params.id);
    const { nombre, descripcion = '', precio, stock, id_categoria } = req.body || {};
    const precioNum = Number(precio), stockNum = Number(stock), categoriaNum = Number(id_categoria);
    if (!Number.isSafeInteger(id) || id <= 0 || typeof nombre !== 'string' || !nombre.trim() ||
        !Number.isFinite(precioNum) || precioNum < 0 || !Number.isSafeInteger(stockNum) || stockNum < 0 ||
        !Number.isSafeInteger(categoriaNum) || categoriaNum <= 0) {
        return res.status(400).json({ mensaje: 'Los datos del producto no son válidos.' });
    }
    try {
        const [resultado] = await db.execute(
            `UPDATE productos SET nombre=?, descripcion=?, precio=?, stock=?, id_categoria=? WHERE id_producto=?`,
            [nombre.trim(), String(descripcion).trim(), precioNum, stockNum, categoriaNum, id]
        );
        if (!resultado.affectedRows) return res.status(404).json({ mensaje: 'No se encontró el producto.' });
        res.json({ mensaje: 'Producto actualizado correctamente.' });
    } catch (error) {
        console.error('Editar producto:', error.message);
        res.status(500).json({ mensaje: 'No se pudo actualizar el producto.' });
    }
});

app.delete('/api/admin/productos/:id', exigirRol('administrador'), async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ mensaje: 'Identificador no válido.' });
    try {
        await db.execute('DELETE FROM productos WHERE id_producto=?', [id]);
        res.json({ mensaje: 'Producto eliminado correctamente.' });
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({ mensaje: 'No se puede eliminar: el producto aparece en pedidos. Puedes editarlo o dejar su stock en cero.' });
        }
        console.error('Eliminar producto:', error.message);
        res.status(500).json({ mensaje: 'No se pudo eliminar el producto.' });
    }
});

app.post('/api/admin/categorias', exigirRol('administrador'), async (req, res) => {
    const nombre = typeof req.body?.nombre === 'string' ? req.body.nombre.trim() : '';
    if (!nombre) return res.status(400).json({ mensaje: 'Escribe el nombre de la categoría.' });
    try {
        const [resultado] = await db.execute('INSERT INTO categorias (nombre) VALUES (?)', [nombre]);
        res.status(201).json({ mensaje: 'Categoría creada correctamente.', id_categoria: resultado.insertId });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: 'Ya existe una categoría con ese nombre.' });
        console.error('Crear categoría:', error.message);
        res.status(500).json({ mensaje: 'No se pudo crear la categoría.' });
    }
});

app.get('/api/admin/pedidos', exigirRol('administrador'), async (req, res) => {
    try {
        const [filas] = await db.query(`
            SELECT p.id_pedido, u.nombre AS cliente, u.correo, p.fecha_pedido, p.estado,
                   COALESCE(SUM(d.cantidad * d.precio_unitario), 0) AS total
            FROM pedidos p
            JOIN usuarios u ON u.id_usuario = p.id_cliente
            LEFT JOIN detalle_pedido d ON d.id_pedido = p.id_pedido
            GROUP BY p.id_pedido, u.nombre, u.correo, p.fecha_pedido, p.estado
            ORDER BY p.id_pedido DESC LIMIT 100
        `);
        res.json(filas);
    } catch (error) {
        console.error('Admin pedidos:', error.message);
        res.status(500).json({ mensaje: 'No se pudieron consultar los pedidos.' });
    }
});

app.get('/api/admin/usuarios', exigirRol('administrador'), async (req, res) => {
    try {
        const [filas] = await db.query(`
            SELECT id_usuario, nombre, correo, rol, activo
            FROM usuarios ORDER BY id_usuario DESC LIMIT 200
        `);
        res.json(filas);
    } catch (error) {
        console.error('Admin usuarios:', error.message);
        res.status(500).json({ mensaje: 'No se pudieron consultar los usuarios.' });
    }
});

app.patch('/api/admin/usuarios/:id/rol', exigirRol('administrador'), async (req, res) => {
    const id = Number(req.params.id);
    const rol = req.body?.rol;
    if (!Number.isSafeInteger(id) || id <= 0 || !['cliente', 'vendedor', 'administrador'].includes(rol)) {
        return res.status(400).json({ mensaje: 'Usuario o rol no válido.' });
    }
    if (id === req.session.usuario.id && rol !== 'administrador') {
        return res.status(400).json({ mensaje: 'No puedes quitarte tu propio rol de administrador.' });
    }
    try {
        const [resultado] = await db.execute('UPDATE usuarios SET rol=? WHERE id_usuario=?', [rol, id]);
        if (!resultado.affectedRows) return res.status(404).json({ mensaje: 'No se encontró el usuario.' });
        res.json({ mensaje: 'Rol actualizado correctamente.' });
    } catch (error) {
        console.error('Cambiar rol:', error.message);
        res.status(500).json({ mensaje: 'No se pudo cambiar el rol.' });
    }
});


async function iniciarServidor() {
    try {
        await db.query('SELECT 1');
        console.log('MySQL conectado correctamente');

        app.listen(3000, () => {
            console.log('Servidor iniciado en http://localhost:3000');
        });
    } catch (error) {
        console.error('Error de conexión:', error.message);
    }
}

iniciarServidor();
