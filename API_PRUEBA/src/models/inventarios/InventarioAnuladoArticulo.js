const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Articulo = require('../recetas/articulo');
const InventarioDetalle = require('./inventarioDetalleArticulo');
const Inventario = require('./inventarioFisicoArticulo');
const Empleado = require('../empleados/empleado');

const InventarioAnuladoArticulo = sequelize.define('inventarioanuladaarticulo', {
    descripcion: {
        type: DataTypes.STRING(250),
        allowNull: false,
    },
    fechaHora: {
        type: DataTypes.DATE,
        allowNull: true,
    },
}, {
    tableName: 'inventario_anulados_articulo',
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
                        await Articulo.decrement(
                            { existencia: balance },
                            { where: { id: det.articuloId } }
                        );
                    } else {
                        await Articulo.increment(
                            { existencia: Math.abs(balance) },
                            { where: { id: det.articuloId } }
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
Empleado.hasMany(InventarioAnuladoArticulo, { foreignKey: 'empleadoId' });
InventarioAnuladoArticulo.belongsTo(Empleado, { foreignKey: 'empleadoId' });

Inventario.hasMany(InventarioAnuladoArticulo, { foreignKey: 'inventarioId' });
InventarioAnuladoArticulo.belongsTo(Inventario, { foreignKey: 'inventarioId' });

module.exports = InventarioAnuladoArticulo;
