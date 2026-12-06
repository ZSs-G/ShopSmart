const jwt = require('jsonwebtoken');

const validarJWT = (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Token requerido'
      });
    }

    const token = authHeader.substring(7);

    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.usuario = payload;

    next();

  } catch (error) {
    console.error('Error de autenticación:', error.message);

    return res.status(401).json({
      ok: false,
      mensaje: 'Token no válido o expirado'
    });
  }
};

module.exports = validarJWT;