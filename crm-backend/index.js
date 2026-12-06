// ========================================
// CRM BACKEND - PUNTO DE ENTRADA
// ========================================
const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
// 1. Cargar variables de entorno
require('dotenv').config();

// 2. Importar dependencias
const express = require('express');
const cors = require('cors');

// 3. Importar conexión a MongoDB
const conectarDB = require('./src/config/db');

// 4. Importar rutas
const usuarioRoutes = require('./src/routes/usuarioRoutes');
const authRoutes = require('./src/routes/authRoutes');
const productoRoutes = require('./src/routes/productoRoutes');
const categoriaRoutes = require('./src/routes/categoriaRoutes');
const pedidoRoutes = require('./src/routes/pedidoRoutes');
const resenaRoutes = require('./src/routes/resenaRoutes');

// 5. Crear aplicación Express
const app = express();

// 6. Conectar a MongoDB
conectarDB();

// 7. Middlewares globales
app.use(cors());
app.use(express.json());

// 8. Rutas de prueba y estado del servidor
app.get('/', (req, res) => {
  res.send('ShopSmart API funcionando 🚀');
});

app.get('/health', (req, res) => {
  res.status(200).json({
    ok: true,
    mensaje: 'ShopSmart API está funcionando',
    baseDatos: require('mongoose').connection.readyState === 1
      ? 'conectada'
      : 'desconectada'
  });
});

// 9. Registrar rutas de la API
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/resenas', resenaRoutes);


// 10. Puerto
const PORT = process.env.PORT || 3000;

// 11. Levantar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
