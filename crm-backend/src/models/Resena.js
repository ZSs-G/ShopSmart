
const mongoose = require('mongoose');

const ResenaSchema = new mongoose.Schema({
  producto: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Producto',
    required: true
  },
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  comentario: {
    type: String,
    required: [true, 'El comentario es obligatorio'],
    trim: true,
    minlength: 3,
    maxlength: 500
  }
}, { timestamps: true });

module.exports = mongoose.model('Resena', ResenaSchema);
