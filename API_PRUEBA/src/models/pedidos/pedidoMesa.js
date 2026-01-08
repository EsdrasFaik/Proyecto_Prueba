const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Mesa = require('../zonas/mesaZona');
const Pedido = require('./pedido');

const PedidoXMesa = sequelize.define('PedidoXMesa', {
    pedidoId: {
        type: DataTypes.INTEGER,
    },
    mesaId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'pedidos_x_mesa',
    timestamps: true
});

Pedido.hasMany(PedidoXMesa, { foreignKey: 'pedidoId' });
PedidoXMesa.belongsTo(Pedido, { foreignKey: 'pedidoId' });

Mesa.hasMany(PedidoXMesa, { foreignKey: 'mesaId' });
PedidoXMesa.belongsTo(Mesa, { foreignKey: 'mesaId' });

module.exports = PedidoXMesa 