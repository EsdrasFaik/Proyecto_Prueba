const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Cliente = require('./cliente');

const ClienteTelefono = sequelize.define('ClienteTelefono', {
  telefono: {
    type: DataTypes.STRING(20),
    allowNull: false,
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
  tableName: 'cliente_telefonos',
  timestamps: false,
});

// Relaciones
Cliente.hasMany(ClienteTelefono, { foreignKey: 'clienteId' });
ClienteTelefono.belongsTo(Cliente, { foreignKey: 'clienteId' });

module.exports = ClienteTelefono;
