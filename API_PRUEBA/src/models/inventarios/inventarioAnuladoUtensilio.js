const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Utensilios = require('../utensilios/utensilio');
const InventarioDetalle = require('./InventarioDetalleUtensilio');
const Inventario = require('./InventarioFisicoUtensilio');
const Empleado = require('../empleados/empleado');

const InventarioAnuladoUtensilio = sequelize.define('inventarioanuladautensilio', {
    descripcion: {
        type: DataTypes.STRING(250),
        allowNull: false,
    },
    fechaHora: {
        type: DataTypes.DATE,
        allowNull: true,
    },
}, {
    tableName: 'inventario_anulados_utensilios',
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
                        await Utensilios.decrement(
                            { existencia: balance },
                            { where: { id: det.utensilioId } }
                        );
                    } else {
                        await Utensilios.increment(
                            { existencia: Math.abs(balance) },
                            { where: { id: det.utensilioId } }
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
Empleado.hasMany(InventarioAnuladoUtensilio, { foreignKey: 'empleadoId' });
InventarioAnuladoUtensilio.belongsTo(Empleado, { foreignKey: 'empleadoId' });

Inventario.hasMany(InventarioAnuladoUtensilio, { foreignKey: 'inventarioId' });
InventarioAnuladoUtensilio.belongsTo(Inventario, { foreignKey: 'inventarioId' });

module.exports = InventarioAnuladoUtensilio;
