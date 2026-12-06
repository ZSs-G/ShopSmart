
const Producto = require('../models/Producto');

// Consultar productos activos
const obtenerProductos = async (req, res) => {
  try {
    const productos = await Producto.find({ activo: true })
      .sort({ createdAt: -1 });

    res.status(200).json({
      ok: true,
      total: productos.length,
      productos
    });
  } catch (error) {
    console.error('Error al consultar productos:', error);
    res.status(500).json({
      ok: false,
      mensaje: 'Error al consultar productos'
    });
  }
};

// Crear producto
const crearProducto = async (req, res) => {
  try {
    const { nombre, descripcion, precio, stock, categoria, imagen } = req.body;

    if (!nombre || !descripcion || precio === undefined || !categoria) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Completa los campos obligatorios'
      });
    }

    const nuevoProducto = await Producto.create({
      nombre,
      descripcion,
      precio,
      stock,
      categoria,
      imagen
    });

    res.status(201).json({
      ok: true,
      mensaje: 'Producto creado correctamente',
      producto: nuevoProducto
    });
  } catch (error) {
    console.error('Error al crear producto:', error);
    res.status(400).json({
      ok: false,
      mensaje: 'No se pudo crear el producto'
    });
  }
};

// Actualizar producto
const actualizarProducto = async (req, res) => {
  try {
    const producto = await Producto.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!producto) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Producto no encontrado'
      });
    }

    res.status(200).json({
      ok: true,
      mensaje: 'Producto actualizado correctamente',
      producto
    });
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.status(400).json({
      ok: false,
      mensaje: 'No se pudo actualizar el producto'
    });
  }
};

// Eliminar producto
const eliminarProducto = async (req, res) => {
  try {
    const producto = await Producto.findByIdAndDelete(req.params.id);

    if (!producto) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Producto no encontrado'
      });
    }

    res.status(200).json({
      ok: true,
      mensaje: 'Producto eliminado correctamente'
    });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(400).json({
      ok: false,
      mensaje: 'No se pudo eliminar el producto'
    });
  }
};

module.exports = {
  obtenerProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto
};
