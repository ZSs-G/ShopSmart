
const mongoose = require('mongoose');

const conectarDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('La variable MONGO_URI no está configurada');
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log('MongoDB conectado correctamente');
    console.log('Base de datos utilizada:', mongoose.connection.name);
    console.log('Servidor:', mongoose.connection.host);
  } catch (error) {
    console.error('Error al conectar con MongoDB:', error.message);
    process.exit(1);
  }
};

module.exports = conectarDB;
