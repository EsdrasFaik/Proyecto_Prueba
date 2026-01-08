const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');

const Utensilio = sequelize.define('Utensilio', {
    nombre: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },
    descripcion: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    existencia: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
    costoUnitario: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    estado: {
        type: DataTypes.ENUM('Activo', 'Inactivo'),
        defaultValue: 'Activo'
    },
}, {
    tableName: 'utensilios',
    timestamps: true
});

module.exports = Utensilio;