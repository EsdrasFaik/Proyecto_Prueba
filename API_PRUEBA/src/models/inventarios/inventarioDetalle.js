const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Producto = require('../productos/producto');
const Inventario = require('./inventarioFisico');

const InventarioDetalle = sequelize.define('inventarioDetalle', {
    existenciaSistema: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    existenciaActual: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    balance: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    costo: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    cierre: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    productoId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    inventarioId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    }
}, {
    tableName: 'inventario_detalles',
    timestamps: false,
    hooks: {
        async afterCreate(instance) {
            try {
                const balance = parseFloat(instance.balance) || 0;
                if (balance !== 0) {
                    if (balance > 0) {
                        await Producto.increment(
                            { existencia: balance },
                            { where: { id: instance.productoId } }
                        );
                    } else {
                        await Producto.decrement(
                            { existencia: Math.abs(balance) },
                            { where: { id: instance.productoId } }
                        );
                    }
                }
            } catch (error) {
                console.error('Error en afterCreate InventarioDetalle:', error);
            }
        },
        async afterBulkCreate(instances, options) {
            // Si usas bulkCreate con individualHooks=false, podrías necesitar esto:
            for (const instance of instances) {
                try {
                    const balance = parseFloat(instance.balance) || 0;
                    if (balance !== 0) {
                        if (balance > 0) {
                            await Producto.increment(
                                { existencia: balance },
                                { where: { id: instance.productoId }, transaction: options.transaction }
                            );
                        } else {
                            await Producto.decrement(
                                { existencia: Math.abs(balance) },
                                { where: { id: instance.productoId }, transaction: options.transaction }
                            );
                        }
                    }
                } catch (error) {
                    console.error('Error en afterBulkCreate InventarioDetalle:', error);
                }
            }
        }
    }
});

// Relaciones
Producto.hasMany(InventarioDetalle, { foreignKey: 'productoId' });
InventarioDetalle.belongsTo(Producto, { foreignKey: 'productoId' });
Inventario.hasMany(InventarioDetalle, { foreignKey: 'inventarioId' });
InventarioDetalle.belongsTo(Inventario, { foreignKey: 'inventarioId' });

module.exports = InventarioDetalle;
