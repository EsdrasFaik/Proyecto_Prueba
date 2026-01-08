const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Producto = require('../productos/producto');
const Pedido = require('./pedido');
const Combo = require('../productos/comboProducto'); // Importamos el modelo Combo

const DetallePedido = sequelize.define('DetallePedido', {
    cantidad: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: {
                args: [1],
                msg: "La cantidad debe ser al menos 1"
            }
        }
    },
    precio: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: {
            min: {
                args: [0],
                msg: "El precio no puede ser negativo"
            }
        }
    },
    notas: {
        type: DataTypes.STRING(250),
        allowNull: true
    },
    estado: {
        type: DataTypes.ENUM('pedido', 'preparacion', 'listo', 'entregado', 'cancelado'),
        defaultValue: 'pedido'
    }
}, {
    tableName: 'detalle_pedidos',
    timestamps: true,
    hooks: {
        afterCreate: async (detalle, options) => {
            const { transaction } = options;
            const producto = await detalle.getProducto({ transaction });
            
            // Si es un producto general, restamos directamente
            if (producto.tipo === 'General') {
                await producto.decrement('existencia', {
                    by: detalle.cantidad,
                    transaction
                });
            }
            // Si es un combo, manejamos sus componentes a través de la tabla Combo
            else if (producto.tipo === 'Combo') {
                const componentes = await Combo.findAll({
                    where: { productoId: producto.id },
                    include: [{
                        model: Producto,
                        as: 'ProductoComponente'
                    }],
                    transaction
                });
                
                for (const componente of componentes) {
                    const productoComponente = componente.ProductoComponente;
                    if (productoComponente.tipo === 'General') {
                        await productoComponente.decrement('existencia', {
                            by: componente.cantidad * detalle.cantidad,
                            transaction
                        });
                    }
                }
            }
        },
        afterDestroy: async (detalle, options) => {
            const { transaction } = options;
            const producto = await detalle.getProducto({ transaction });
            
            // Revertimos las operaciones de decremento
            if (producto.tipo === 'General') {
                await producto.increment('existencia', {
                    by: detalle.cantidad,
                    transaction
                });
            }
            else if (producto.tipo === 'Combo') {
                const componentes = await Combo.findAll({
                    where: { productoId: producto.id },
                    include: [{
                        model: Producto,
                        as: 'ProductoComponente'
                    }],
                    transaction
                });
                
                for (const componente of componentes) {
                    const productoComponente = componente.ProductoComponente;
                    if (productoComponente.tipo === 'General') {
                        await productoComponente.increment('existencia', {
                            by: componente.cantidad * detalle.cantidad,
                            transaction
                        });
                    }
                }
            }
        },
        afterUpdate: async (detalle, options) => {
        // Solo actuar si la columna 'cantidad' ha cambiado
        if (detalle.changed('cantidad')) {
            const { transaction } = options;
            const producto = await detalle.getProducto({ transaction });
            const cantidadAnterior = detalle.previous('cantidad');
            const diferencia = detalle.cantidad - cantidadAnterior;

            // Si la diferencia es 0, no hacer nada
            if (diferencia === 0) return;

            // Función reutilizable para ajustar la existencia
            const ajustarExistencia = async (prod, cant) => {
                if (prod.tipo === 'General') {
                    // Decrement acepta números negativos, lo que lo convierte en increment
                    await prod.decrement('existencia', { by: cant, transaction });
                }
            };

            // Ajusta la existencia para el producto principal o sus componentes
            if (producto.tipo === 'Combo') {
                const componentes = await Combo.findAll({
                    where: { productoId: producto.id },
                    include: [{ model: Producto, as: 'ProductoComponente' }],
                    transaction
                });
                for (const comp of componentes) {
                    await ajustarExistencia(comp.ProductoComponente, comp.cantidad * diferencia);
                }
            } else {
                await ajustarExistencia(producto, diferencia);
            }
        }
    }

    }
});



Producto.hasMany(DetallePedido, { foreignKey: 'productoId' });
DetallePedido.belongsTo(Producto, { foreignKey: 'productoId' });

module.exports = DetallePedido;