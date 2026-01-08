const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Utensilio = require('../utensilios/utensilio');
const Inventario = require('./InventarioFisicoUtensilio');

const InventarioDetalleUtensilio = sequelize.define('inventarioDetalleUtensilio', {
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
    utensilioId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    inventarioId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    }
}, {
    tableName: 'inventario_detalles_utensilios',
    timestamps: false,
    hooks: {
        async afterCreate(instance) {
            try {
                const balance = parseFloat(instance.balance) || 0;
                if (balance !== 0) {
                    if (balance > 0) {
                        await Utensilio.increment(
                            { existencia: balance },
                            { where: { id: instance.utensilioId } }
                        );
                    } else {
                        await Utensilio.decrement(
                            { existencia: Math.abs(balance) },
                            { where: { id: instance.utensilioId } }
                        );
                    }
                }
            } catch (error) {
                console.error('Error en afterCreate InventarioDetalleUtensilio:', error);
            }
        },
        async afterBulkCreate(instances, options) {
            // Si usas bulkCreate con individualHooks=false, podrías necesitar esto:
            for (const instance of instances) {
                try {
                    const balance = parseFloat(instance.balance) || 0;
                    if (balance !== 0) {
                        if (balance > 0) {
                            await Utensilio.increment(
                                { existencia: balance },
                                { where: { id: instance.utensilioId }, transaction: options.transaction }
                            );
                        } else {
                            await Utensilio.decrement(
                                { existencia: Math.abs(balance) },
                                { where: { id: instance.utensilioId }, transaction: options.transaction }
                            );
                        }
                    }
                } catch (error) {
                    console.error('Error en afterBulkCreate InventarioDetalleUtensilio:', error);
                }
            }
        }
    }
});

// Relaciones
Utensilio.hasMany(InventarioDetalleUtensilio, { foreignKey: 'utensilioId' });
InventarioDetalleUtensilio.belongsTo(Utensilio, { foreignKey: 'utensilioId' });
Inventario.hasMany(InventarioDetalleUtensilio, { foreignKey: 'inventarioId' });
InventarioDetalleUtensilio.belongsTo(Inventario, { foreignKey: 'inventarioId' });

module.exports = InventarioDetalleUtensilio;
