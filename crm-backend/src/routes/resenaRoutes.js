
const express = require('express');
const router = express.Router();

const {
  obtenerResenas,
  crearResena,
  eliminarResena
} = require('../controllers/resenaController');

const validarJWT = require('../middlewares/validarJWT');
const tieneRol = require('../middlewares/tieneRol');

// Consultar reseñas
router.get('/', obtenerResenas);

// Publicar reseña (cliente autenticado)
router.post('/', validarJWT, crearResena);

// Eliminar reseña (solo administrador)
router.delete('/:id', validarJWT, tieneRol('admin'), eliminarResena);

module.exports = router;
