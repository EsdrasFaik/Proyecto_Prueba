const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');

const InventarioFisicoArticulo = sequelize.define('inventarioFisicoArticulo', {
    fecha: {
        type: DataTypes.DATE,
        allowNull: false,
    },
    estado: {
        type: DataTypes.ENUM('Activo', 'Anulada'),
        allowNull: true,
    },
}, {
    tableName: 'inventario_fisico_articulo',
    timestamps: false,
});

module.exports = InventarioFisicoArticulo;