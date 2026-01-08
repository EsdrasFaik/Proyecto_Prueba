const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');

const InventarioFisicoUtensilio = sequelize.define('inventarioFisicoUtensilio', {
    fecha: {
        type: DataTypes.DATE,
        allowNull: false,
    },
    estado: {
        type: DataTypes.ENUM('Activo', 'Anulada'),
        allowNull: true,
    },
}, {
    tableName: 'inventario_fisico_utensilios',
    timestamps: false,
});

module.exports = InventarioFisicoUtensilio;