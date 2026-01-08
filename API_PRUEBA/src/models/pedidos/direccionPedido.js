const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Pedido = require('./pedido');
const Direccion = require('../clientes/clienteDireccion');


const DireccionPedido = sequelize.define('DireccionPedido', {
  direccion: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  longitud: {
    type: DataTypes.DOUBLE,
    allowNull: true,
  },
  latitud: {
    type: DataTypes.DOUBLE,
    allowNull: true,
  }
}, {
  tableName: 'direccion_pedidos',
  timestamps: true
});

Pedido.hasMany(DireccionPedido, { foreignKey: 'pedidoId' });
DireccionPedido.belongsTo(Pedido, { foreignKey: 'pedidoId' });

module.exports = DireccionPedido;