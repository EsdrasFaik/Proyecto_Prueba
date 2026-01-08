const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Empleado = require('../empleados/empleado');
const Cliente = require('../clientes/cliente');
const DetallePedido = require('./detallePedido');
const Producto = require('../productos/producto');

const Pedido = sequelize.define('Pedido', {
    empleadoId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    fechahora: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    clienteId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    Nota: {
        type: DataTypes.STRING(250),
        allowNull: true
    },
    tiempoEntrega: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 0
      },
    modalidad: {
        type: DataTypes.ENUM('ME', 'DO', 'LL'),
        allowNull: false
    },
    estado: {
        type: DataTypes.ENUM('pedido', 'preparacion', 'listo', 'entregado', 'cancelado'),
        defaultValue: 'pedido'
    },
    facturado: {
        type: DataTypes.ENUM('pendiente','facturado'),
        defaultValue: 'pendiente'
    }
}, {
    tableName: 'pedidos',
    timestamps: true,

    hooks: {
        afterUpdate: async (pedido, options) => {
            // Solo actuar si el campo 'estado' ha cambiado a 'cancelado'
            if (pedido.changed('estado') && pedido.estado === 'cancelado') {
                const { transaction } = options;

                // Encuentra todos los detalles asociados a este pedido
                const detalles = await DetallePedido.findAll({
                    where: { pedidoId: pedido.id },
                    include: [{ model: Producto }], // Incluye la información del producto
                    transaction
                });

                // Itera sobre cada detalle para devolver la existencia
                for (const detalle of detalles) {
                    const producto = detalle.Producto;

                    // Función reutilizable para devolver (incrementar) la existencia
                    const devolverExistencia = async (prod, cant) => {
                        if (prod.tipo === 'General') {
                            await prod.increment('existencia', { by: cant, transaction });
                        }
                    };

                    if (producto.tipo === 'Combo') {
                        // Si es un combo, busca sus componentes de tipo 'General'
                        const componentes = await Combo.findAll({
                            where: { productoId: producto.id },
                            include: [{ model: Producto, as: 'ProductoComponente' }],
                            transaction
                        });

                        for (const comp of componentes) {
                            await devolverExistencia(comp.ProductoComponente, comp.cantidad * detalle.cantidad);
                        }
                    } else {
                        // Si es un producto simple, devuelve su existencia
                        await devolverExistencia(producto, detalle.cantidad);
                    }
                }
            }
        }
    }
    // --- FIN DE LA CORRECCIÓN ---
});




Cliente.hasMany(Pedido, { foreignKey: 'clienteId' });
Pedido.belongsTo(Cliente, { foreignKey: 'clienteId' });

Empleado.hasMany(Pedido, { foreignKey: 'empleadoId' });
Pedido.belongsTo(Empleado, { foreignKey: 'empleadoId' });

module.exports = Pedido;

