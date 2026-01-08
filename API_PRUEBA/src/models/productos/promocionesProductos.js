const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Promocion = require('./promociones');
const Producto = require('./producto');


const ProductoPromocion = sequelize.define('ProductoPromocion', {
    promocionId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    productoId: { 
        type: DataTypes.INTEGER,
        allowNull: false, 
        comment: 'ID del producto afectado por esta promoción'
    },

    cantidad: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        comment: 'Cantidad de este producto (o de esta oferta pre-empaquetada) que aplica para la promoción'
    },
    
    precioPromocional: { 
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        comment: 'Precio especial del producto si está cubierto por esta promoción'
    },
    porcentajeDescuento: { 
        type: DataTypes.DECIMAL(10, 2), 
        allowNull: true,
        comment: 'Porcentaje de descuento para este producto en esta promoción'
    }
}, {
    tableName: 'productos_promocion',
    timestamps: false
});

    ProductoPromocion.belongsTo(Promocion, {
        foreignKey: 'promocionId'
    });
    Promocion.hasMany(ProductoPromocion, {
        foreignKey: 'promocionId'
    });
    
    ProductoPromocion.belongsTo(Producto, {
        foreignKey: 'productoId'
    });
    Producto.hasMany(ProductoPromocion, {
        foreignKey: 'productoId'
    });

    module.exports = ProductoPromocion;