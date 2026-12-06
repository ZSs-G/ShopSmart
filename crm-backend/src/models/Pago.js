
const mongoose = require('mongoose');

const PagoSchema = new mongoose.Schema({
  pedido: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pedido',
    required: true
  },
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  metodo: {
    type: String,
    enum: ['tarjeta', 'transferencia', 'efectivo'],
    required: true
  },
  monto: {
    type: Number,
    required: true,
    min: 0
  },
  estado: {
    type: String,
    enum: ['aprobado', 'rechazado', 'pendiente'],
    default: 'aprobado'
  },
  referencia: {
    type: String,
    required: true,
    unique: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Pago', PagoSchema);
