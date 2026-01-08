const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');

const Usuario = sequelize.define('Usuario', {
  nombre: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  tipoUsuario: {
    type: DataTypes.ENUM('Cliente', 'Empleado', 'Mesero', 'Cocina'),
    allowNull: false
  },
  correo: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  pin: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: '000000'
  },
  intentos: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  contrasena: {
    type: DataTypes.STRING(250),
    allowNull: false
  },
  estado: {
    type: DataTypes.ENUM('Activo', 'Bloqueado', 'Inactivo', 'Logeado'),
    defaultValue: 'Activo'
  }
}, {
  timestamps: true,
  tableName: 'Usuarios'
});

module.exports = Usuario;
