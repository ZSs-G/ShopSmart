
const express = require('express');
const router = express.Router();

const {
  obtenerProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} = require('../controllers/productoController');

const validarJWT = require('../middlewares/validarJWT');
const tieneRol = require('../middlewares/tieneRol');

// Catálogo público
router.get('/', obtenerProductos);

// Solo administradores
router.post('/', validarJWT, tieneRol('admin'), crearProducto);
router.put('/:id', validarJWT, tieneRol('admin'), actualizarProducto);
router.delete('/:id', validarJWT, tieneRol('admin'), eliminarProducto);

module.exports = router;
