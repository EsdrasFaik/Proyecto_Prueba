const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Mesero = require('./mesero');

const MeseroDireccion = sequelize.define('MeseroDireccion', {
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
    tableName: 'mesero_direcciones',
    timestamps: false,
});

// Relaciones
Mesero.hasMany(MeseroDireccion, { foreignKey: 'meseroId' });
MeseroDireccion.belongsTo(Mesero, { foreignKey: 'meseroId' });

module.exports = MeseroDireccion;