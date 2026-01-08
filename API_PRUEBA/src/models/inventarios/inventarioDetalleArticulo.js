const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Articulo = require('../recetas/articulo');
const Inventario = require('./inventarioFisicoArticulo');

const InventarioDetalleArticulo = sequelize.define('inventarioDetalleArticulo', {
    existenciaSistema: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    existenciaActual: {
        type: DataTypes.DECIMAL(10, 2),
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
    articuloId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    inventarioId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    }
}, {
    tableName: 'inventario_detalles_articulo',
    timestamps: false,
    hooks: {
        async afterCreate(instance, options) {
            try {
                const balance = parseFloat(instance.balance) || 0;
                if (balance !== 0) {
                    const updateData = { existencia: Math.abs(balance) };
                    const updateOptions = {
                        where: { id: instance.articuloId },
                        transaction: options.transaction 
                    };

                    if (balance > 0) {
                        await Articulo.increment(updateData, updateOptions);
                    } else {
                        await Articulo.decrement(updateData, updateOptions);
                    }
                }
            } catch (error) {
                console.error('Error en afterCreate InventarioDetalleArticulo:', error);
                throw error;
            }
        },
        async afterBulkCreate(instances, options) {
            for (const instance of instances) {
                try {
                    const balance = parseFloat(instance.balance) || 0;
                    if (balance !== 0) {
                        const updateData = { existencia: Math.abs(balance) };
                        const updateOptions = {
                            where: { id: instance.articuloId },
                            transaction: options.transaction
                        };
                        if (balance > 0) {
                            await Articulo.increment(updateData, updateOptions);
                        } else {
                            await Articulo.decrement(updateData, updateOptions);
                        }
                    }
                } catch (error) {
                    console.error('Error en afterBulkCreate InventarioDetalleArticulo:', error);
                    throw error;
                }
            }
        }
    }
});

Articulo.hasMany(InventarioDetalleArticulo, { foreignKey: 'articuloId' });
InventarioDetalleArticulo.belongsTo(Articulo, { foreignKey: 'articuloId' });

Inventario.hasMany(InventarioDetalleArticulo, { foreignKey: 'inventarioId' });
InventarioDetalleArticulo.belongsTo(Inventario, { foreignKey: 'inventarioId' });

module.exports = InventarioDetalleArticulo;