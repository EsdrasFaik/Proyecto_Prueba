const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Empleado = require('./empleado');

const EmpleadoTelefono = sequelize.define('EmpleadoTelefono', {
    telefono: {
        type: DataTypes.STRING(20),
        allowNull: false,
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
    tableName: 'Empleado_telefonos',
    timestamps: false,
});

// Relaciones
Empleado.hasMany(EmpleadoTelefono, { foreignKey: 'empleadoId' });
EmpleadoTelefono.belongsTo(Empleado, { foreignKey: 'empleadoId' });

module.exports = EmpleadoTelefono;
