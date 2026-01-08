const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Usuario = require('../usuarios/usuario');

const Cliente = sequelize.define('Cliente', {
  primerNombre: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  segundoNombre: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  primerApellido: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  segundoApellido: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  correo: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
  },
  rtn: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  identidad: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  imagen: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  nombreCompleto: {
    type: DataTypes.VIRTUAL,
    get() {
      return `${this.primerNombre} ${this.segundoNombre ? this.segundoNombre : ''} ${this.primerApellido} ${this.segundoApellido ? this.segundoApellido : ''}`;
    },
    set(value) {
      throw new Error('No se puede cargar el nombre completo');
    },
  },
  genero: {
    type: DataTypes.ENUM('Masculino', 'Femenino'),
    allowNull: true,
  },
}, {
  tableName: 'clientes',
  timestamps: true,
});
// Relaciones
Usuario.hasMany(Cliente, { foreignKey: 'usuarioId' });
Cliente.belongsTo(Usuario, { foreignKey: 'usuarioId' });

module.exports = Cliente;
