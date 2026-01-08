const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Producto = require('../productos/producto');
const InventarioDetalle = require('./inventarioDetalle');
const Inventario = require('./inventarioFisico');
const Empleado = require('../empleados/empleado');

const InventarioAnulado = sequelize.define('inventarioanulada', {
    descripcion: {
        type: DataTypes.STRING(250),
        allowNull: false,
    },
    fechaHora: {
        type: DataTypes.DATE,
        allowNull: true,
    },
}, {
    tableName: 'inventario_anulados',
    timestamps: true,
    hooks: {
        async afterCreate(instance) {
            try {
                
                const detalles = await InventarioDetalle.findAll({
                    where: { inventarioId: instance.inventarioId }
                });
                for (const det of detalles) {
                    const balance = parseFloat(det.balance) || 0;
                    if (balance === 0) continue;
                    if (balance > 0) {
                        await Producto.decrement(
                            { existencia: balance },
                            { where: { id: det.productoId } }
                        );
                    } else {
                        await Producto.increment(
                            { existencia: Math.abs(balance) },
                            { where: { id: det.productoId } }
                        );
                    }
                }
            } catch (error) {
                console.error('Error al restaurar el stock después de anular el inventario:', error);
            }
        }
    },
});

// Relación con Usuario
Empleado.hasMany(InventarioAnulado, { foreignKey: 'empleadoId' });
InventarioAnulado.belongsTo(Empleado, { foreignKey: 'empleadoId' });

Inventario.hasMany(InventarioAnulado, { foreignKey: 'inventarioId' });
InventarioAnulado.belongsTo(Inventario, { foreignKey: 'inventarioId' });

module.exports = InventarioAnulado;
