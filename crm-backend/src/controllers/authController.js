const Usuario = require('../models/Usuario');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

//-----------------------TOKEN SISTEMA NUEVO----------
const RefreshToken = require("../models/RefreshToken");

const {
  generarAccessToken,
  generarRefreshToken
} = require("../utils/generarTokens");
//------------------

// LOGIN
const login = async (req, res) => {
  try {

    const { email, password } = req.body;

    // 1️⃣ Buscar usuario
    const usuario = await Usuario.findOne({ email });

    if (!usuario) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Usuario no existe'
      });
    }

    // 2️⃣ Validar contraseña
    const passwordValido = bcrypt.compareSync(
      password,
      usuario.password
    );

    if (!passwordValido) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Password incorrecto'
      });
    }

    //// 3️⃣ Generar TOKEN DIRECTO
    //const token = jwt.sign(
    //  { uid: usuario._id, nombre: usuario.nombre },
    //  process.env.JWT_SECRET,
    //  { expiresIn: '4h' }
    //);

    //---ESTO SE ESTA INCORPORANDO MEJORA DEL TOKEN---------------
    
    // 3. generar tokens
const accessToken = generarAccessToken(usuario);
const refreshToken = generarRefreshToken(usuario);

// 4. guardar refresh token en BD
await RefreshToken.create({
  usuario: usuario._id,
  token: refreshToken
});

// Eliminamos este acceso a token y lo reemplazamos por el de una sola respuesta ---------
////res.json({
 // ok: true,
//  accessToken,
//  refreshToken
//});
 // 5️⃣ Respuesta FINAL (UNA SOLA RESPUESTA)
    res.json({
      ok: true,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      },
      accessToken,
      refreshToken
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      ok: false,
      mensaje: 'Error en login'
    });
  }
};


//----------------------------------------
// Borrar esta respuesta a usuario por que ya esta definida arriba-----------
    //// 4️⃣ Respuesta
   // res.json({
   //   ok: true,
   //   usuario,
  //    token
   // });
//--------------------------------
 // } catch (error) {
 //   console.error(error);

  //  res.status(500).json({
 //     ok: false,
  //    mensaje: 'Error en login'
  //  });
 // }
//};

//module.exports = {
  //login
//};
//----------------------------------------------
// =================================================
// RENOVAR ACCESS TOKEN (REFRESH TOKEN)
// =================================================
const renovarToken = async (req, res) => {

  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({
      ok: false,
      mensaje: "Refresh token requerido"
    });
  }

  try {

    // 1. Verificar firma y expiración del JWT
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET
    );

    // 2. Verificar que el Refresh Token exista en MongoDB
    const tokenGuardado = await RefreshToken.findOne({
      token: refreshToken
    });

    if (!tokenGuardado) {
      return res.status(403).json({
        ok: false,
        mensaje: "Refresh token no autorizado"
      });
    }

    // 3. Preparar datos del usuario
    const usuarioToken = {
      _id: decoded.id,
      rol: decoded.rol
    };

    // 4. Generar nuevo Access Token
    const nuevoAccessToken = generarAccessToken(usuarioToken);

    // 5. Enviar nuevo Access Token
    res.json({
      ok: true,
      accessToken: nuevoAccessToken
    });

  } catch (error) {

    return res.status(403).json({
      ok: false,
      mensaje: "Refresh token inválido o expirado"
    });
  }
};


// =================================================
// EXPORTS
// =================================================
module.exports = {
  login,
  renovarToken
};