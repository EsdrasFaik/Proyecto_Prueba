const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Empleado = require('./empleado');

const EmpleadoDireccion = sequelize.define('EmpleadoDireccion', {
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
    },
    empleadoId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Empleado,
            key: 'id',
        },
    },
}, {
    tableName: 'Empleado_direcciones',
    timestamps: false,
});

// Relaciones
Empleado.hasMany(EmpleadoDireccion, { foreignKey: 'empleadoId' });
EmpleadoDireccion.belongsTo(Empleado, { foreignKey: 'empleadoId' });

module.exports = EmpleadoDireccion;