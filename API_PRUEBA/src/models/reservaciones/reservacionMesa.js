const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Mesa = require('../zonas/mesaZona');
const Reservacion = require('./reservacion');

const ReservacionMesa = sequelize.define('ReservacionMesa', {
    reservacionId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    mesaId: { 
        type: DataTypes.INTEGER,
        allowNull: false, 
    },

}, {
    tableName: 'reservaciones_mesas',
    timestamps: false
});

ReservacionMesa.belongsTo(Reservacion, { foreignKey: 'reservacionId' });
Reservacion.hasMany(ReservacionMesa, { foreignKey: 'reservacionId' });

ReservacionMesa.belongsTo(Mesa, { foreignKey: 'mesaId' });
Mesa.hasMany(ReservacionMesa, { foreignKey: 'mesaId' });

module.exports = ReservacionMesa;