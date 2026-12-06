
const Categoria = require('../models/Categoria');

const obtenerCategorias = async (req, res) => {
  try {
    const categorias = await Categoria.find({ activo: true })
      .sort({ nombre: 1 });

    res.json({
      ok: true,
      total: categorias.length,
      categorias
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      mensaje: 'Error al obtener las categorías'
    });
  }
};

const crearCategoria = async (req, res) => {
  try {
    const { nombre, descripcion } = req.body;

    if (!nombre || !nombre.trim()) {
      return res.status(400).json({
        ok: false,
        mensaje: 'El nombre de la categoría es obligatorio'
      });
    }

    const nombreNormalizado = nombre.trim();

    const existente = await Categoria.findOne({
      nombre: { $regex: `^${nombreNormalizado.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' }
    });

    if (existente) {
      return res.status(409).json({
        ok: false,
        mensaje: 'Esta categoría ya existe'
      });
    }

    const categoria = await Categoria.create({
      nombre: nombreNormalizado,
      descripcion: descripcion || ''
    });

    res.status(201).json({
      ok: true,
      mensaje: 'Categoría creada correctamente',
      categoria
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      mensaje: 'Error al crear la categoría'
    });
  }
};

const actualizarCategoria = async (req, res) => {
  try {
    const { nombre, descripcion } = req.body;

    const categoria = await Categoria.findByIdAndUpdate(
      req.params.id,
      {
        nombre: nombre?.trim(),
        descripcion
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!categoria) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Categoría no encontrada'
      });
    }

    res.json({
      ok: true,
      mensaje: 'Categoría actualizada correctamente',
      categoria
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      mensaje: 'Error al actualizar la categoría'
    });
  }
};

const eliminarCategoria = async (req, res) => {
  try {
    const categoria = await Categoria.findByIdAndUpdate(
      req.params.id,
      { activo: false },
      { new: true }
    );

    if (!categoria) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Categoría no encontrada'
      });
    }

    res.json({
      ok: true,
      mensaje: 'Categoría desactivada correctamente'
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      mensaje: 'Error al eliminar la categoría'
    });
  }
};

module.exports = {
  obtenerCategorias,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria
};
