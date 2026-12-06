
const express = require('express');
const router = express.Router();

const {
  obtenerCategorias,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria
} = require('../controllers/categoriaController');

const validarJWT = require('../middlewares/validarJWT');
const tieneRol = require('../middlewares/tieneRol');

router.get('/', obtenerCategorias);
router.post('/', validarJWT, tieneRol('admin'), crearCategoria);
router.put('/:id', validarJWT, tieneRol('admin'), actualizarCategoria);
router.delete('/:id', validarJWT, tieneRol('admin'), eliminarCategoria);

module.exports = router;
