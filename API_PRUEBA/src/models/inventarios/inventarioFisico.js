const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');

const InventarioFisico = sequelize.define('inventarioFisico', {
    fecha: {
        type: DataTypes.DATE,
        allowNull: false,
    },
    estado: {
        type: DataTypes.ENUM('Activo', 'Anulada'),
        allowNull: true,
    },
}, {
    tableName: 'inventario_fisico',
    timestamps: false,
});

module.exports = InventarioFisico;