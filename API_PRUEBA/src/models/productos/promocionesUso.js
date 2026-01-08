// models/PromocionesUso.js
const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Promocion = require('./promociones'); 
const Cliente = require('../clientes/cliente'); 
const Pedido = require('../pedidos/pedido'); 

const PromocionesUso = sequelize.define('PromocionesUso', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
}, {
    tableName: 'promociones_uso',
    timestamps: true,
});

Promocion.hasMany(PromocionesUso, { foreignKey: 'promocionId' });
PromocionesUso.belongsTo(Promocion, { foreignKey: 'promocionId' });

Cliente.hasMany(PromocionesUso, { foreignKey: 'clienteId' });
PromocionesUso.belongsTo(Cliente, { foreignKey: 'clienteId' });

Pedido.hasMany(PromocionesUso, { foreignKey: 'pedidoId' });
PromocionesUso.belongsTo(Pedido, { foreignKey: 'pedidoId' });

module.exports = PromocionesUso;