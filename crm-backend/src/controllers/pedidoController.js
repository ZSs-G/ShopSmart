
const mongoose = require('mongoose');
const Pedido = require('../models/Pedido');
const Pago = require('../models/Pago');
const Producto = require('../models/Producto');

// Crear pedido y registrar pago simulado
const crearPedido = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { productos, metodo } = req.body;

    if (!Array.isArray(productos) || productos.length === 0) {
      return res.status(400).json({
        ok: false,
        mensaje: 'El carrito está vacío'
      });
    }

    if (!['tarjeta', 'transferencia', 'efectivo'].includes(metodo)) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Método de pago no válido'
      });
    }

    // Evitar cantidades repetidas o inválidas
    const cantidades = new Map();

    for (const item of productos) {
      if (
        !mongoose.Types.ObjectId.isValid(item.producto) ||
        !Number.isInteger(item.cantidad) ||
        item.cantidad < 1
      ) {
        return res.status(400).json({
          ok: false,
          mensaje: 'Hay productos o cantidades inválidas'
        });
      }

      const id = item.producto.toString();
      cantidades.set(id, (cantidades.get(id) || 0) + item.cantidad);
    }

    let pedidoCreado;
    let pagoCreado;

    await session.withTransaction(async () => {
      const productosPedido = [];
      let total = 0;

      for (const [id, cantidad] of cantidades) {
        // Descontar stock únicamente si hay unidades suficientes
        const producto = await Producto.findOneAndUpdate(
          {
            _id: id,
            activo: true,
            stock: { $gte: cantidad }
          },
          {
            $inc: { stock: -cantidad }
          },
          {
            new: true,
            session
          }
        );

        if (!producto) {
          throw new Error(
            `No hay stock suficiente para el producto ${id}`
          );
        }

        const subtotal = producto.precio * cantidad;
        total += subtotal;

        productosPedido.push({
          producto: producto._id,
          nombre: producto.nombre,
          precio: producto.precio,
          cantidad,
          subtotal
        });
      }

      const pedidos = await Pedido.create([{
        usuario: req.usuario.id,
        productos: productosPedido,
        total,
        estado: 'completado'
      }], { session });

      pedidoCreado = pedidos[0];

      const pagos = await Pago.create([{
        pedido: pedidoCreado._id,
        usuario: req.usuario.id,
        metodo,
        monto: total,
        estado: 'aprobado',
        referencia: `SHOP-${new mongoose.Types.ObjectId()}`
      }], { session });

      pagoCreado = pagos[0];
    });

    return res.status(201).json({
      ok: true,
      mensaje: 'Compra realizada correctamente',
      pedido: pedidoCreado,
      pago: pagoCreado
    });

  } catch (error) {
    console.error('Error al crear pedido:', error);

    return res.status(400).json({
      ok: false,
      mensaje: error.message || 'No se pudo procesar la compra'
    });

  } finally {
    await session.endSession();
  }
};

// Consultar pedidos propios; el administrador puede consultar todos
const obtenerPedidos = async (req, res) => {
  try {
    const filtro = req.usuario.rol === 'admin'
      ? {}
      : { usuario: req.usuario.id };

    const pedidos = await Pedido.find(filtro)
      .populate('usuario', 'nombre email')
      .sort({ createdAt: -1 });

    res.json({
      ok: true,
      total: pedidos.length,
      pedidos
    });

  } catch (error) {
    console.error('Error al consultar pedidos:', error);
    res.status(500).json({
      ok: false,
      mensaje: 'No se pudieron obtener los pedidos'
    });
  }
};

// Consultar pagos propios; el administrador puede consultar todos
const obtenerPagos = async (req, res) => {
  try {
    const filtro = req.usuario.rol === 'admin'
      ? {}
      : { usuario: req.usuario.id };

    const pagos = await Pago.find(filtro)
      .populate('pedido')
      .sort({ createdAt: -1 });

    res.json({
      ok: true,
      total: pagos.length,
      pagos
    });

  } catch (error) {
    console.error('Error al consultar pagos:', error);
    res.status(500).json({
      ok: false,
      mensaje: 'No se pudieron obtener los pagos'
    });
  }
};

module.exports = {
  crearPedido,
  obtenerPedidos,
  obtenerPagos
};
