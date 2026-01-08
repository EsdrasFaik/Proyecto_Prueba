const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Cliente = require('./cliente');

const ClienteDireccion = sequelize.define('ClienteDireccion', {
  direccion: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  longitud:{
    type: DataTypes.DOUBLE,
    allowNull:true,
  },
  latitud:{
    type: DataTypes.DOUBLE,
    allowNull:true,
  },
  clienteId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Cliente,
      key: 'id',
    },
  },
}, {
  tableName: 'cliente_direcciones',
  timestamps: false,
});

// Relaciones
Cliente.hasMany(ClienteDireccion, { foreignKey: 'clienteId' });
ClienteDireccion.belongsTo(Cliente, { foreignKey: 'clienteId' });

module.exports = ClienteDireccion;
