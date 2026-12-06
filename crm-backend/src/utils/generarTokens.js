
const jwt = require('jsonwebtoken');

// Access Token: duración corta
const generarAccessToken = (usuario) => {
  return jwt.sign(
    {
      id: usuario._id.toString(),
      rol: usuario.rol
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '15m'
    }
  );
};

// Refresh Token: duración de siete días
const generarRefreshToken = (usuario) => {
  return jwt.sign(
    {
      id: usuario._id.toString(),
      rol: usuario.rol
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: '7d'
    }
  );
};

module.exports = {
  generarAccessToken,
  generarRefreshToken
};
