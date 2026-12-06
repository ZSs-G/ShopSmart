
const express = require('express');
const router = express.Router();

const {
  login,
  renovarToken
} = require('../controllers/authController');

const {
  crearUsuario
} = require('../controllers/usuarioController');

// Registro público de clientes
router.post('/register', crearUsuario);

// Inicio de sesión
router.post('/login', login);

// Renovación del access token
router.post('/refresh', renovarToken);

module.exports = router;
