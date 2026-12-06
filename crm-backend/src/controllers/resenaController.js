
const Resena = require('../models/Resena');
const Pedido = require('../models/Pedido');
const Pago = require('../models/Pago');
const mongoose = require('mongoose');


// Consultar reseñas
const obtenerResenas = async (req, res) => {
  try {
    const resenas = await Resena.find()
      .populate('producto', 'nombre')
      .populate('usuario', 'nombre')
      .sort({ createdAt: -1 });

    res.json({
      ok: true,
      total: resenas.length,
      resenas
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      mensaje: 'Error al obtener las reseñas'
    });
  }
};

// Crear reseña
const crearResena = async (req, res) => {
  try {
    const { producto, comentario } = req.body;
    const usuario = req.usuario.id;

    if (!producto || !mongoose.Types.ObjectId.isValid(producto)) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Selecciona un producto válido'
      });
    }

    if (!comentario || comentario.trim().length < 3) {
      return res.status(400).json({
        ok: false,
        mensaje: 'El comentario debe tener al menos 3 caracteres'
      });
    }

    if (comentario.trim().length > 500) {
      return res.status(400).json({
        ok: false,
        mensaje: 'El comentario no puede superar 500 caracteres'
      });
    }

    const compra = await Pedido.findOne({
  usuario,
  'productos.producto': producto,
  estado: 'completado'
});

if (!compra) {
  return res.status(403).json({
    ok: false,
    mensaje: 'Solo puedes reseñar productos que hayas comprado'
  });
}

const pagoAprobado = await Pago.findOne({
  pedido: compra._id,
  usuario,
  estado: 'aprobado'
});

if (!pagoAprobado) {
  return res.status(403).json({
    ok: false,
    mensaje: 'Necesitas tener un pago aprobado para reseñar este producto'
  });
}


    const existente = await Resena.findOne({ producto, usuario });

    if (existente) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Ya has publicado una reseña para este producto'
      });
    }

    const resena = await Resena.create({
      producto,
      usuario,
      comentario: comentario.trim()
    });

    res.status(201).json({
      ok: true,
      mensaje: 'Reseña publicada correctamente',
      resena
    });
  } catch (error) {
    console.error('Error al crear reseña:', error);
    res.status(500).json({
      ok: false,
      mensaje: 'Error al publicar la reseña'
    });
  }
};

// Eliminar reseña (administrador)
const eliminarResena = async (req, res) => {
  try {
    const resena = await Resena.findByIdAndDelete(req.params.id);

    if (!resena) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Reseña no encontrada'
      });
    }

    res.json({
      ok: true,
      mensaje: 'Reseña eliminada correctamente'
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      mensaje: 'Error al eliminar la reseña'
    });
  }
};

module.exports = {
  obtenerResenas,
  crearResena,
  eliminarResena
};

