const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Mesero = require('./mesero');

const MeseroTelefono = sequelize.define('MeseroTelefono', {
    telefono: {
        type: DataTypes.STRING(20),
        allowNull: false,
    },
}, {
    tableName: 'meseros_telefonos',
    timestamps: false,
});

// Relaciones
Mesero.hasMany(MeseroTelefono, { foreignKey: 'meseroId' });
MeseroTelefono.belongsTo(Mesero, { foreignKey: 'meseroId' });

module.exports = MeseroTelefono;
