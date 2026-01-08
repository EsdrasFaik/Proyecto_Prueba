const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Producto = require('./producto'); // Asegúrate de importar el modelo Producto

const Combo = sequelize.define('Combo', {
    cantidad: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
        allowNull: false
    }
}, {
    tableName: 'combos',
    timestamps: false 
});

Combo.belongsTo(Producto, {
    foreignKey: 'productoId'
});
Producto.hasMany(Combo, {
    foreignKey: 'productoId'
});
Combo.belongsTo(Producto, {
    foreignKey: 'productoId2',
    as:'ProductoComponente'
});
Producto.hasMany(Combo, {
    foreignKey: 'productoId2',
    as:'ProductoComponente'
});
module.exports = Combo;