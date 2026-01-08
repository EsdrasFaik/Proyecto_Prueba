const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Cliente = require('../clientes/cliente');

const Reservacion = sequelize.define('Reservacion', {

    fecha: {
        type: DataTypes.DATEONLY, 
        allowNull: false
    },
    hora_inicio: {
        type: DataTypes.TIME, 
        allowNull: false
    },
    hora_fin: {
        type: DataTypes.TIME, 
        allowNull: false
    },

    estado: {
        type: DataTypes.ENUM('pendiente', 'confirmada', 'cancelada', 'finalizada'),
        defaultValue: 'pendiente'
    }
}, {
    tableName: 'reservaciones',
    timestamps: true
});


Reservacion.belongsTo(Cliente, { foreignKey: 'clienteId' });
Cliente.hasMany(Reservacion, { foreignKey: 'clienteId' });

module.exports = Reservacion;