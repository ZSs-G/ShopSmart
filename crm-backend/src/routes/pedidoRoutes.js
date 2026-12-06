
const express = require('express');
const router = express.Router();

const {
  crearPedido,
  obtenerPedidos,
  obtenerPagos
} = require('../controllers/pedidoController');

const validarJWT = require('../middlewares/validarJWT');

router.post('/', validarJWT, crearPedido);
router.get('/', validarJWT, obtenerPedidos);
router.get('/pagos', validarJWT, obtenerPagos);

module.exports = router;
