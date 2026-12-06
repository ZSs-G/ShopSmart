const Usuario = require('../models/Usuario');

//-inea nueva de encriptamiento ---
const bcrypt = require('bcryptjs');
//---------------------------------

// Crear nuevo usuario


const crearUsuario = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Nombre, email y contraseña son obligatorios'
      });
    }

    // Normalizar correo electrónico
    const emailNormalizado = email.trim().toLowerCase();

    // Validar formato del correo electrónico
    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!formatoEmail.test(emailNormalizado)) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Ingresa un correo electrónico válido. Ejemplo: usuario@gmail.com'
      });
    }

    // Validar seguridad de la contraseña
    const formatoPassword =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/;

    if (!formatoPassword.test(password)) {
      return res.status(400).json({
        ok: false,
        mensaje: 'La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula, un número y un símbolo especial'
      });
    }

    // Diagnóstico de registro
    console.log('--- DIAGNÓSTICO DE REGISTRO ---');
    console.log('Base de datos:', require('mongoose').connection.name);
    console.log('Buscando correo:', emailNormalizado);

    const usuarioExistente = await Usuario.findOne({
      email: emailNormalizado
    });

    console.log('¿Usuario encontrado?:', !!usuarioExistente);
    console.log('-------------------------------');

    // Comprobar si el correo ya existe
    if (usuarioExistente) {
      return res.status(409).json({
        ok: false,
        mensaje: 'Este correo ya está registrado'
      });
    }

    // Cifrar contraseña
    const passwordHash = await bcrypt.hash(password, 10);

    // Crear usuario
    const nuevoUsuario = await Usuario.create({
      nombre: nombre.trim(),
      email: emailNormalizado,
      password: passwordHash,
      rol: 'user'
    });

    return res.status(201).json({
      ok: true,
      mensaje: 'Usuario creado correctamente',
      usuario: {
        id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        email: nuevoUsuario.email,
        rol: nuevoUsuario.rol
      }
    });

  } catch (error) {
    console.error('Error al crear usuario:', error);

    return res.status(500).json({
      ok: false,
      mensaje: 'Error al crear usuario'
    });
  }
};



// Obtener todos los usuarios
// Obtener usuarios según el rol
const obtenerUsuarios = async (req, res) => {
  try {
    let usuarios;

    if (req.usuario.rol === 'admin') {
      // El administrador puede consultar todos los usuarios
      usuarios = await Usuario.find()
        .select('-password -__v');
    } else {
      // El usuario normal solamente puede consultar su propia cuenta
      usuarios = await Usuario.find({
        _id: req.usuario.id
      }).select('-password -__v');
    }

    return res.json({
      ok: true,
      total: usuarios.length,
      usuarios
    });

  } catch (error) {
    console.error('Error al obtener usuarios:', error);

    return res.status(500).json({
      ok: false,
      mensaje: 'Error al obtener usuarios'
    });
  }
};

// Actualizar usuario recordando usar criterio

const actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, password, activo } = req.body;

    if (req.usuario.rol !== 'admin' && req.usuario.id !== id) {
  return res.status(403).json({
    ok: false,
    mensaje: 'No tienes permiso para editar este usuario'
  });
  }

    const datosActualizar = {};

    if (nombre !== undefined) {
      if (!nombre.trim()) {
        return res.status(400).json({
          ok: false,
          mensaje: 'El nombre no puede estar vacío'
        });
      }
      datosActualizar.nombre = nombre.trim();
    }

    if (email !== undefined) {
      if (!email.trim()) {
        return res.status(400).json({
          ok: false,
          mensaje: 'El email no puede estar vacío'
        });
      }

      const emailNormalizado = email.trim().toLowerCase();

// Validar formato del correo electrónico
const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

if (!formatoEmail.test(emailNormalizado)) {
  return res.status(400).json({
    ok: false,
    mensaje: 'Ingresa un correo electrónico válido. Ejemplo: usuario@gmail.com'
  });
}

const emailExistente = await Usuario.findOne({
  email: emailNormalizado,
  _id: { $ne: id }
});

      if (emailExistente) {
        return res.status(409).json({
          ok: false,
          mensaje: 'Este correo ya está registrado'
        });
      }

      datosActualizar.email = emailNormalizado;
    }

    if (password !== undefined && password.trim()) {
  const formatoPassword =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/;

  if (!formatoPassword.test(password)) {
    return res.status(400).json({
      ok: false,
      mensaje: 'La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula, un número y un símbolo especial'
    });
  }

  datosActualizar.password = await bcrypt.hash(password, 10);
}

        if (activo !== undefined) {
      if (req.usuario.rol !== 'admin') {
        return res.status(403).json({
          ok: false,
          mensaje: 'Solo el administrador puede cambiar el estado de una cuenta'
        });
      }

      datosActualizar.activo = activo;
    }

    const usuarioActualizado = await Usuario.findByIdAndUpdate(
      id,
      datosActualizar,
      { new: true, runValidators: true }
    ).select('-password -__v');

    if (!usuarioActualizado) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Usuario no encontrado'
      });
    }

    return res.status(200).json({
      ok: true,
      mensaje: 'Usuario actualizado correctamente',
      usuario: usuarioActualizado
    });

  } catch (error) {
    console.error('Error al actualizar usuario:', error);

    return res.status(500).json({
      ok: false,
      mensaje: 'Error al actualizar usuario'
    });
  }
};


// Eliminar usuario especifico
const eliminarUsuario = async (req, res) => {
  try {

    const { id } = req.params;

    const usuarioEliminado = await Usuario.findByIdAndDelete(id);

    if (!usuarioEliminado) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Usuario no encontrado'
      });
    }

    res.status(200).json({
      ok: true,
      mensaje: 'Usuario eliminado correctamente'
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      ok: false,
      mensaje: 'Error al eliminar usuario',
      error: error.message
    });
  }
};

// Adicion a la consulta de usuarios,nput y delete
module.exports = {
  crearUsuario,
  obtenerUsuarios,
  actualizarUsuario,
  eliminarUsuario
};
//module.exports = {
  //crearUsuario
//};

