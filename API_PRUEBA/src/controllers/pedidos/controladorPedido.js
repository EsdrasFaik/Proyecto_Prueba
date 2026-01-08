const { Op, Sequelize, fn, col } = require('sequelize');
const Pedido = require('../../models/pedidos/pedido');
const DetallePedido = require('../../models/pedidos/detallePedido');
const Producto = require('../../models/productos/producto');
const Cliente = require('../../models/clientes/cliente');
const Empleado = require('../../models/empleados/empleado');
const Mesa = require('../../models/zonas/mesaZona');
const { sequelize } = require('../../config/database');
const PedidoXMesa = require('../../models/pedidos/pedidoMesa');
const Combo = require('../../models/productos/comboProducto');
const DireccionPedido = require('../../models/pedidos/direccionPedido');
const Promocion = require('../../models/productos/promociones');
const PromocionesUso = require('../../models/productos/promocionesUso');
const Receta = require('../../models/recetas/receta'); 
const DetalleReceta = require('../../models/recetas/detalleReceta');
const Articulo = require('../../models/recetas/articulo'); 
const UnidadMedida = require('../../models/recetas/unidadMedida'); 
const ProductoPromocion = require('../../models/productos/promocionesProductos');
const CategoriaProducto = require('../../models/productos/categoriaProducto');
const ImagenProducto = require('../../models/productos/imagenProducto')

exports.getPedidos = async (req, res) => {
    try {
        const { estado, fechaInicio, fechaFin } = req.query;
        const whereConditions = {};

        if (estado) {
            whereConditions.estado = estado;
        }

        if (fechaInicio && fechaFin) {
            whereConditions.fechahora = {
                [Op.between]: [new Date(fechaInicio), new Date(fechaFin)]
            };
        } else if (fechaInicio) {
            whereConditions.fechahora = {
                [Op.gte]: new Date(fechaInicio)
            };
        } else if (fechaFin) {
            whereConditions.fechahora = {
                [Op.lte]: new Date(fechaFin)
            };
        }
        const pedidos = await Pedido.findAll({
            where: whereConditions,
            include: [
                {
                    model: DetallePedido,
                    include: [
                        {
                            model: Producto,
                            include: [
                                {
                                    model: ImagenProducto, 
                                    attributes: ['imagen']
                                },
                                {
                                    model: Promocion,
                                    as: 'promocionesAplicables',
                                    through: {
                                        model: ProductoPromocion,
                                        attributes: ['precioPromocional', 'porcentajeDescuento']
                                    },
                                    required: false,
                                    
                                },
                                { 
                                    model: CategoriaProducto 
                                },
                                {
                                    model: Receta,
                                    include: [
                                        {
                                            model: DetalleReceta,
                                            include: [
                                                {
                                                    model: Articulo,
                                                    include: {
                                                        model: UnidadMedida,
                                                        attributes: ['id', 'nombre', 'abreviatura', 'magnitud']
                                                    }
                                                }
                                            ]
                                        },
                                        {
                                            model: UnidadMedida,
                                            attributes: ['id', 'nombre', 'abreviatura', 'magnitud']
                                        }
                                    ]
                                },
                                {
                                    model: Combo,
                                    include: [
                                        {
                                            model: Producto,
                                            as: 'ProductoComponente',
                                            attributes: ['id', 'nombre', 'tipo', 'tiempoPreparacion'],
                                            include: [
                                                {
                                                    model: Receta,
                                                    include: [
                                                        {
                                                            model: DetalleReceta,
                                                            include: [
                                                                {
                                                                    model: Articulo,
                                                                    include: {
                                                                        model: UnidadMedida,
                                                                        attributes: ['id', 'nombre', 'abreviatura', 'magnitud']
                                                                    }
                                                                }
                                                            ]
                                                        },
                                                        {
                                                            model: UnidadMedida,
                                                            attributes: ['id', 'nombre', 'abreviatura', 'magnitud']
                                                        }
                                                    ]
                                                }
                                            ]
                                        }
                                    ]
                                }
                            ]
                        }
                    ]
                },
                {
                    model: PromocionesUso,
                    include: [
                        {
                            model: Promocion,
                            include: [
                                {
                                    model: ProductoPromocion,
                                    attributes: ['precioPromocional', 'porcentajeDescuento', 'productoId']
                                }
                            ]
                        }
                    ],
                    required: false
                },
                {
                    model: Cliente,
                    attributes: ['primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido', 'nombreCompleto']
                },
                {
                    model: Empleado,
                    attributes: ['primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido', 'nombreCompleto']
                },
                {
                    model: PedidoXMesa,
                    required: false,
                    include: [
                        {
                            model: Mesa,
                            attributes: ['nombre_mostrar']
                        }
                    ]
                },
                {
                    model: DireccionPedido, 
                    required: false
                }
            ],
            order: [['fechahora', 'DESC']]
        });

        const pedidosConPromocion = pedidos.map(pedido => {
            const pedidoJSON = pedido.toJSON();
            
            // Obtener todas las promociones usadas en este pedido (AGREGADO)
            const promocionesUsadas = pedidoJSON.PromocionesUsos || [];
            
            pedidoJSON.DetallePedidos = pedidoJSON.DetallePedidos.map(detalle => {
                const producto = detalle.Producto;
                
                // VERIFICAR SI ESTE PRODUCTO ESPECÍFICO USÓ PROMOCIÓN EN ESTE PEDIDO (AGREGADO)
                const promocionParaEsteProducto = promocionesUsadas.find(promoUso => {
                    return promoUso.Promocion && 
                           promoUso.Promocion.ProductoPromocions &&
                           promoUso.Promocion.ProductoPromocions.some(pp => pp.productoId === detalle.productoId);
                });

                let precioPromocional = null;
                let porcentajeDescuento = null;
                let tuvoPromocion = false;

                if (promocionParaEsteProducto) {
                    tuvoPromocion = true;
                    const productoPromocion = promocionParaEsteProducto.Promocion.ProductoPromocions.find(pp => pp.productoId === detalle.productoId);
                    if (productoPromocion) {
                        precioPromocional = productoPromocion.precioPromocional;
                        porcentajeDescuento = productoPromocion.porcentajeDescuento;
                    }
                }

                // Si no tuvo promoción, usar los datos normales del producto
                if (!tuvoPromocion && producto && producto.promocionesAplicables && producto.promocionesAplicables.length > 0) {
                    const promo = producto.promocionesAplicables[0];
                    if (promo.ProductoPromocion) {
                        precioPromocional = promo.ProductoPromocion.precioPromocional;
                        porcentajeDescuento = promo.ProductoPromocion.porcentajeDescuento;
                    }
                }

                // Limpiar datos innecesarios
                if (detalle.Producto) {
                    detalle.Producto.precioPromocional = precioPromocional;
                    detalle.Producto.porcentajeDescuento = porcentajeDescuento;
                    delete detalle.Producto.promocionesAplicables;
                }

                return {
                    ...detalle,
                    tuvoPromocion: tuvoPromocion // AGREGADO: indicar si este producto específico tuvo promoción
                };
            });

            // Limpiar datos del pedido (AGREGADO)
            delete pedidoJSON.PromocionesUsos;
            return pedidoJSON;
        });

        res.json(pedidosConPromocion);
    } catch (error) {
        console.error('Error al obtener pedidos:', error);
        res.status(500).json({ error: 'Error al obtener los pedidos', detalles: error.message });
    }
};

exports.getPedidosListarFiltros = async (req, res) => {
    try {
        const { clienteId, empleadoId, fechaInicio, fechaFin } = req.query;
        let where = {};
        
        if (clienteId) where.clienteId = clienteId;
        if (empleadoId) where.empleadoId = empleadoId;
        
        if (fechaInicio && fechaFin) {
            where.fechahora = { [Op.between]: [new Date(fechaInicio), new Date(fechaFin)] };
        } else if (fechaInicio) {
            where.fechahora = { [Op.gte]: new Date(fechaInicio) };
        } else if (fechaFin) {
            where.fechahora = { [Op.lte]: new Date(fechaFin) };
        }

        const pedidos = await Pedido.findAll({
            where,
            include: [
                {
                    model: DetallePedido,
                    include: [
                        {
                            model: Producto,
                            include: [
                                {
                                    model: ImagenProducto, 
                                    attributes: ['imagen']
                                },
                                {
                                    model: Promocion,
                                    as: 'promocionesAplicables',
                                    through: {
                                        model: ProductoPromocion,
                                        attributes: ['precioPromocional', 'porcentajeDescuento']
                                    },
                                    required: false,
                                },
                                { 
                                    model: CategoriaProducto 
                                },
                                {
                                    model: Combo,
                                    include: [
                                        {
                                            model: Producto,
                                            as: 'ProductoComponente',
                                            attributes: ['id', 'nombre', 'tipo', 'tiempoPreparacion'],
                                            include: [
                                                {
                                                    model: Promocion,
                                                    as: 'promocionesAplicables',
                                                    through: {
                                                        model: ProductoPromocion,
                                                        attributes: ['precioPromocional', 'porcentajeDescuento']
                                                    },
                                                    required: false
                                                }
                                            ]
                                        }
                                    ]
                                }
                            ]
                        }
                    ]
                },
            
                {
                    model: PromocionesUso,
                    include: [
                        {
                            model: Promocion,
                            include: [
                                {
                                    model: ProductoPromocion,
                                    attributes: ['precioPromocional', 'porcentajeDescuento', 'productoId']
                                }
                            ]
                        }
                    ],
                    required: false
                },
                {
                    model: Cliente,
                    attributes: ['id', 'nombreCompleto', 'primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido']
                },
                {
                    model: Empleado,
                    attributes: ['id', 'nombreCompleto', 'primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido']
                },
                {
                    model: PedidoXMesa,
                    required: false 
                },
                {
                    model: DireccionPedido,
                    required: false 
                }
            ],
        });

        const pedidosConPromocion = pedidos.map(pedido => {
            const pedidoJSON = pedido.toJSON();
            
            // Obtener todas las promociones usadas en este pedido
            const promocionesUsadas = pedidoJSON.PromocionesUsos || [];
            
            pedidoJSON.DetallePedidos = pedidoJSON.DetallePedidos.map(detalle => {
                const producto = detalle.Producto;
                
                // VERIFICAR SI ESTE PRODUCTO ESPECÍFICO USÓ PROMOCIÓN EN ESTE PEDIDO
                const promocionParaEsteProducto = promocionesUsadas.find(promoUso => {
                    // Buscar si esta promoción aplica a este producto
                    return promoUso.Promocion && 
                           promoUso.Promocion.ProductoPromocions &&
                           promoUso.Promocion.ProductoPromocions.some(pp => pp.productoId === detalle.productoId);
                });

                let precioPromocional = null;
                let porcentajeDescuento = null;
                let tuvoPromocion = false;

                if (promocionParaEsteProducto) {
                    tuvoPromocion = true;
                    const productoPromocion = promocionParaEsteProducto.Promocion.ProductoPromocions.find(pp => pp.productoId === detalle.productoId);
                    if (productoPromocion) {
                        precioPromocional = productoPromocion.precioPromocional;
                        porcentajeDescuento = productoPromocion.porcentajeDescuento;
                    }
                }

                // Si no tuvo promoción, usar los datos normales del producto
                if (!tuvoPromocion && producto && producto.promocionesAplicables && producto.promocionesAplicables.length > 0) {
                    const promo = producto.promocionesAplicables[0];
                    if (promo.ProductoPromocion) {
                        precioPromocional = promo.ProductoPromocion.precioPromocional;
                        porcentajeDescuento = promo.ProductoPromocion.porcentajeDescuento;
                    }
                }

                // Limpiar datos innecesarios
                if (detalle.Producto) {
                    detalle.Producto.precioPromocional = precioPromocional;
                    detalle.Producto.porcentajeDescuento = porcentajeDescuento;
                    delete detalle.Producto.promocionesAplicables;
                }

                return {
                    ...detalle,
                    tuvoPromocion: tuvoPromocion
                };
            });

            // Limpiar datos del pedido
            delete pedidoJSON.PromocionesUsos;
            return pedidoJSON;
        });

        res.status(200).json(pedidosConPromocion);
    } catch (error) {
        console.error("Error al obtener pedidos:", error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

exports.getPedidoClienteId = async (req, res) => {
    try {
        const { clienteId } = req.query;
        const pedidos = await Pedido.findAll({
            where: { clienteId: clienteId },
            include: [
                {
                    model: DetallePedido,
                    include: [
                        {
                            model: Producto,
                            include: [
                                {
                                    model: Promocion,
                                    as: 'promocionesAplicables',
                                    through: {
                                        model: ProductoPromocion,
                                        attributes: ['precioPromocional', 'porcentajeDescuento']
                                    },
                                    required: false
                                },
                                {
                                    model: Combo,
                                    include: [
                                        {
                                            model: Producto,
                                            as: 'ProductoComponente',
                                            attributes: ['id', 'nombre', 'tipo', 'tiempoPreparacion'],
                                            include: [
                                                {
                                                    model: Promocion,
                                                    as: 'promocionesAplicables',
                                                    through: {
                                                        model: ProductoPromocion,
                                                        attributes: ['precioPromocional', 'porcentajeDescuento']
                                                    },
                                                    required: false
                                                }
                                            ]
                                        }
                                    ]
                                }
                            ]
                        }
                    ]
                },
                // INCLUIR PromocionesUso a nivel de Pedido
                {
                    model: PromocionesUso,
                    include: [
                        {
                            model: Promocion,
                            include: [
                                {
                                    model: ProductoPromocion,
                                    attributes: ['precioPromocional', 'porcentajeDescuento', 'productoId']
                                }
                            ]
                        }
                    ],
                    required: false
                },
                {
                    model: Cliente,
                    attributes: ['id', 'nombreCompleto', 'primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido']
                },
                {
                    model: Empleado,
                    attributes: ['id', 'nombreCompleto', 'primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido']
                },
                {
                    model: PedidoXMesa,
                    required: false 
                },
                {
                    model: DireccionPedido,
                    required: false 
                }
            ],
        });

        const pedidosConPromocion = pedidos.map(pedido => {
            const pedidoJSON = pedido.toJSON();
            
            // Obtener todas las promociones usadas en este pedido
            const promocionesUsadas = pedidoJSON.PromocionesUsos || [];
            
            pedidoJSON.DetallePedidos = pedidoJSON.DetallePedidos.map(detalle => {
                const producto = detalle.Producto;
                
                // VERIFICAR SI ESTE PRODUCTO ESPECÍFICO USÓ PROMOCIÓN EN ESTE PEDIDO
                const promocionParaEsteProducto = promocionesUsadas.find(promoUso => {
                    // Buscar si esta promoción aplica a este producto
                    return promoUso.Promocion && 
                           promoUso.Promocion.ProductoPromocions &&
                           promoUso.Promocion.ProductoPromocions.some(pp => pp.productoId === detalle.productoId);
                });

                let precioPromocional = null;
                let porcentajeDescuento = null;
                let tuvoPromocion = false;

                if (promocionParaEsteProducto) {
                    tuvoPromocion = true;
                    const productoPromocion = promocionParaEsteProducto.Promocion.ProductoPromocions.find(pp => pp.productoId === detalle.productoId);
                    if (productoPromocion) {
                        precioPromocional = productoPromocion.precioPromocional;
                        porcentajeDescuento = productoPromocion.porcentajeDescuento;
                    }
                }

                // Si no tuvo promoción, usar los datos normales del producto
                if (!tuvoPromocion && producto && producto.promocionesAplicables && producto.promocionesAplicables.length > 0) {
                    const promo = producto.promocionesAplicables[0];
                    if (promo.ProductoPromocion) {
                        precioPromocional = promo.ProductoPromocion.precioPromocional;
                        porcentajeDescuento = promo.ProductoPromocion.porcentajeDescuento;
                    }
                }

                // Limpiar datos innecesarios
                if (detalle.Producto) {
                    detalle.Producto.precioPromocional = precioPromocional;
                    detalle.Producto.porcentajeDescuento = porcentajeDescuento;
                    delete detalle.Producto.promocionesAplicables;
                }

                return {
                    ...detalle,
                    tuvoPromocion: tuvoPromocion
                };
            });

            // Limpiar datos del pedido
            delete pedidoJSON.PromocionesUsos;
            return pedidoJSON;
        });

        res.status(200).json(pedidosConPromocion);
    } catch (error) {
        console.error("Error al obtener pedidos:", error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

exports.getPedidoById = async (req, res) => {
    try {
        const { id } = req.query

        const pedido = await Pedido.findByPk(id, {
            include: [
                {
                    model: DetallePedido,
                    include: [
                        {
                            model: Producto,
                            include: [{
                                model: Combo,
                                include: [
                                    {
                                        model: Producto,
                                        as: 'ProductoComponente',
                                        attributes: ['id', 'nombre', 'tipo', 'tiempoPreparacion']
                                    }
                                ]
                            }]
                        }
                    ]
                },
                {
                    model: Cliente,
                    attributes: ['id', 'nombreCompleto', 'primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido']
                },
                {
                    model: Empleado,
                    attributes: ['id', 'nombreCompleto', 'primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido']
                },
                { model: PedidoXMesa, required: false },
                { model: DireccionPedido, required: false }
            ],
        });

        if (!pedido) {
            return res.status(404).json({ error: 'Pedido no encontrado' });
        }

        res.status(200).json(pedido);

    } catch (error) {
        console.error("Error al obtener el pedido para la comanda:", error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

exports.getPedidoConteoClienteId = async (req, res) => {
    try {
        const { clienteId } = req.query;
        if (!clienteId) {
            return res.status(400).json({ error: "El clienteId es obligatorio." });
        }

        // Contar pedidos por estado
        const conteoEstados = await Pedido.findAll({
            where: { clienteId: clienteId },
            attributes: [
                'estado',
                [Sequelize.fn('COUNT', Sequelize.col('estado')), 'cantidad']
            ],
            group: ['estado'],
            raw: true
        });

        // Formatear respuesta con todos los estados (incluso los que tienen 0)
        const estadosBase = {
            pedido: 0,
            preparacion: 0,
            listo: 0,
            entregado: 0,
            cancelado: 0
        };

        // Llenar con los datos obtenidos
        conteoEstados.forEach(item => {
            if (estadosBase.hasOwnProperty(item.estado)) {
                estadosBase[item.estado] = parseInt(item.cantidad);
            }
        });

        res.status(200).json(estadosBase);
    } catch (error) {
        console.error("Error al obtener conteo de pedidos por cliente ID:", error);
        res.status(500).json({ error: error.message });
    }
};

exports.getPedidoConteoGeneral = async (req, res) => {
    try {
        // Contar pedidos por estado sin filtrar por empleado
        const conteoEstados = await Pedido.findAll({
            attributes: [
                'estado',
                [Sequelize.fn('COUNT', Sequelize.col('estado')), 'cantidad']
            ],
            group: ['estado'],
            raw: true
        });

        const estadosBase = {
            pedido: 0,
            preparacion: 0,
            listo: 0,
            entregado: 0,
            cancelado: 0
        };

        // Llenar con los datos obtenidos
        conteoEstados.forEach(item => {
            if (estadosBase.hasOwnProperty(item.estado)) {
                estadosBase[item.estado] = parseInt(item.cantidad);
            }
        });

        res.status(200).json(estadosBase);
    } catch (error) {
        console.error("Error al obtener conteo general de pedidos:", error);
        res.status(500).json({ error: error.message });
    }
};


exports.getUsosPromociones = async (req, res) => {
    const { clienteId } = req.query;

    try {
        const currentDate = new Date();
        const startOfToday = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
        const endOfToday = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 23, 59, 59, 999);

        const currentTime = currentDate.toTimeString().split(' ')[0];
        const currentDayName = currentDate.toLocaleString('es-HN', { weekday: 'long' });
        const normalizedDayName = currentDayName.charAt(0).toUpperCase() + currentDayName.slice(1).toLowerCase();
        const dayMapping = {
            'Miércoles': 'Miercoles',
            'Sábado': 'Sabado'
        };
        const currentDayForPromo = dayMapping[normalizedDayName] || normalizedDayName;

        // 1. Obtener todas las promociones activas y que cumplen con las condiciones de tiempo
        const promocionesActivas = await Promocion.findAll({
            where: {
                estado: 'Activa',
                [Op.and]: [
                    {
                        [Op.or]: [
                            { fecha_inicio: { [Op.lte]: endOfToday } },
                            { fecha_inicio: null }
                        ]
                    },
                    {
                        [Op.or]: [
                            { fecha_fin: { [Op.gte]: startOfToday } },
                            { fecha_fin: null }
                        ]
                    },
                    {
                        [Op.or]: [
                            { dias: { [Op.like]: `%${currentDayForPromo}%` } },
                            { dias: { [Op.eq]: "Lunes,Martes,Miercoles,Jueves,Viernes,Sabado,Domingo" } }
                        ]
                    },
                    {
                        [Op.or]: [
                            { hora_inicio: { [Op.lte]: currentTime } },
                            { hora_inicio: null }
                        ]
                    },
                    {
                        [Op.or]: [
                            { hora_fin: { [Op.gte]: currentTime } },
                            { hora_fin: null }
                        ]
                    }
                ]
            }
        });

        const resumenUsosPromociones = [];

        // 2. Para cada promoción activa, calcular usos generales y por cliente
        for (const promocion of promocionesActivas) {
            let totalGeneralProductos = 0;
            let totalProductosPorCliente = 0;

            // --- Calcular usos generales utilizando agregación directa ---
            const resultGeneral = await PromocionesUso.findAll({
                attributes: [
                    [fn('SUM', col('Pedido->DetallePedidos.cantidad')), 'totalCantidad']
                ],
                where: {
                    promocionId: promocion.id
                },
                include: [{
                    model: Pedido,
                    attributes: [], // No necesitamos atributos del Pedido directamente
                    required: true, // INNER JOIN: PromocionesUso debe tener un Pedido asociado
                    include: [{
                        model: DetallePedido,
                        attributes: [], // No necesitamos atributos de DetallePedido directamente
                        required: true, // INNER JOIN: Pedido debe tener un DetallePedido asociado
                    }]
                }],
                raw: true // Esto devuelve resultados planos, no instancias de modelo
            });

            if (resultGeneral && resultGeneral.length > 0 && resultGeneral[0].totalCantidad !== null) {
                totalGeneralProductos = parseInt(resultGeneral[0].totalCantidad);
            }

            // --- Calcular usos por cliente si clienteId está presente ---
            if (clienteId) {
                // Opcional: Validar si el cliente existe
                const cliente = await Cliente.findByPk(clienteId);
                if (!cliente) {
                    // Si el cliente no existe, los usos por cliente se mantendrán en 0.
                    // No es un error crítico para la API si solo estamos informando.
                } else {
                    const resultPorCliente = await PromocionesUso.findAll({
                        attributes: [
                            [fn('SUM', col('Pedido->DetallePedidos.cantidad')), 'totalCantidad']
                        ],
                        where: {
                            promocionId: promocion.id,
                            clienteId: clienteId
                        },
                        include: [{
                            model: Pedido,
                            attributes: [],
                            required: true,
                            include: [{
                                model: DetallePedido,
                                attributes: [],
                                required: true,
                            }]
                        }],
                        raw: true
                    });

                    if (resultPorCliente && resultPorCliente.length > 0 && resultPorCliente[0].totalCantidad !== null) {
                        totalProductosPorCliente = parseInt(resultPorCliente[0].totalCantidad);
                    }
                }
            }

            resumenUsosPromociones.push({
                promocionId: promocion.id,
                nombrePromocion: promocion.nombre,
                tipoPromocion: promocion.tipo,
                usosTotalesProductos: totalGeneralProductos,
                usosMaximosPromocion: promocion.max_usos,
                ...(clienteId && {
                    usosProductosPorCliente: totalProductosPorCliente,
                    usosMaximosPorCliente: promocion.max_usos_por_cliente
                })
            });
        }

        res.status(200).json(resumenUsosPromociones);

    } catch (error) {
        console.error('Error al obtener el resumen de uso de promociones:', error);
        // Imprime el stack de error completo para depuración avanzada
        console.error('Stack del error:', error.stack);
        res.status(500).json({ error: 'Error interno del servidor al obtener el resumen de uso de promociones.', detalles: error.message });
    }
};

exports.createPedido = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const {
            clienteId,
            empleadoId,
            detalles, 
            Nota,
            modalidad,
            tiempoEntrega,
            mesaId,
            direccion,
            longitud,
            latitud
        } = req.body;

        // Validaciones básicas
        if (!Array.isArray(detalles) || detalles.length === 0) {
            await t.rollback();
            return res.status(400).json({ error: 'El pedido debe tener al menos un producto.' });
        }

        if (modalidad === 'ME' && !mesaId) {
            await t.rollback();
            return res.status(400).json({ error: 'Para modalidad ME se requiere mesaId.' });
        }

        if (modalidad === 'DO' && (!direccion || !longitud || latitud === undefined)) {
            await t.rollback();
            return res.status(400).json({ error: 'Para modalidad DO se requiere dirección, longitud y latitud.' });
        }

        // Configuración para validar promociones
        const currentDate = new Date();
        const startOfToday = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
        const endOfToday = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 23, 59, 59, 999);
        const currentTime = currentDate.toTimeString().split(' ')[0];

        // Crear el pedido
        const pedido = await Pedido.create({
            clienteId,
            empleadoId,
            Nota,
            modalidad,
            tiempoEntrega
        }, { transaction: t });

        const promocionesValidas = new Set();

        // Procesar cada detalle del pedido
        for (const detalle of detalles) {
            const producto = await Producto.findByPk(detalle.productoId, {
                include: [{
                    model: Promocion,
                    as: 'promocionesAplicables',
                    through: { attributes: [] }
                }],
                transaction: t
            });

            if (!producto) {
                await t.rollback();
                return res.status(404).json({ error: `Producto ID ${detalle.productoId} no encontrado.` });
            }

            if (producto.existencia < detalle.cantidad) {
                await t.rollback();
                return res.status(400).json({ error: `Stock insuficiente para ${producto.nombre}` });
            }

            // Validar promociones aplicables
            if (producto.promocionesAplicables?.length > 0) {
                const promocion = producto.promocionesAplicables[0];
                
                // Validar si la promoción está activa y vigente
                const isPromoValid = await validarVigenciaPromocion(
                    promocion, 
                    currentDate, 
                    startOfToday, 
                    endOfToday, 
                    currentTime
                );

                if (isPromoValid) {
                    promocionesValidas.add(promocion.id);
                }
            }

            // Crear detalle del pedido
            await DetallePedido.create({
                cantidad: detalle.cantidad,
                precio: detalle.precio,
                notas: detalle.notas || null,
                pedidoId: pedido.id,
                productoId: producto.id
            }, { transaction: t });

        }

        // Registrar usos de promociones válidas
        for (const promocionId of promocionesValidas) {
            await PromocionesUso.create({
                promocionId,
                clienteId,
                pedidoId: pedido.id
            }, { transaction: t });
        }

        // Manejar modalidad (Mesa o Domicilio)
        if (modalidad === 'ME') {
            await PedidoXMesa.create({
                pedidoId: pedido.id,
                mesaId
            }, { transaction: t });
        } else if (modalidad === 'DO') {
            await DireccionPedido.create({
                pedidoId: pedido.id,
                direccion,
                longitud,
                latitud
            }, { transaction: t });
        }

        await t.commit();

        // Obtener el pedido completo para la respuesta
        const pedidoFinal = await Pedido.findByPk(pedido.id, {
            include: [
                {
                    model: DetallePedido,
                    include: [
                        { 
                            model: Producto,
                            include: [{
                                model: Promocion,
                                as: 'promocionesAplicables',
                                through: { attributes: [] }
                            }]
                        }
                    ]
                },
                {
                    model: PromocionesUso,
                    include: [Promocion]
                },
                Cliente,
                Empleado,
                { model: PedidoXMesa, required: false },
                { model: DireccionPedido, required: false }
            ]
        });

        return res.status(201).json(pedidoFinal);

    } catch (error) {
        if (t && !t.finished) {
            await t.rollback();
        }
        console.error('Error al crear pedido:', error);
        return res.status(500).json({ 
            error: error.message || 'Error al crear el pedido' 
        });
    }
};

// Función auxiliar para validar vigencia de promoción
async function validarVigenciaPromocion(promocion, currentDate, startOfToday, endOfToday, currentTime) {
    // Validar estado
    if (promocion.estado !== 'Activa') return false;

    // Validar fechas
    const fechaInicio = promocion.fecha_inicio ? new Date(promocion.fecha_inicio) : null;
    const fechaFin = promocion.fecha_fin ? new Date(promocion.fecha_fin) : null;
    
    if (fechaInicio && fechaInicio > endOfToday) return false;
    if (fechaFin && fechaFin < startOfToday) return false;

    // Validar horarios
    if (promocion.hora_inicio && currentTime < promocion.hora_inicio) return false;
    if (promocion.hora_fin && currentTime > promocion.hora_fin) return false;

    return true;
}

exports.updatePedido = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.query;
        // Separamos 'detalles' del resto de datos del pedido
        const { detalles, ...datosPedido } = req.body;

        const pedido = await Pedido.findByPk(id, { transaction: t });
        if (!pedido) {
            await t.rollback();
            return res.status(404).json({ error: 'Pedido no encontrado' });
        }

        // Actualiza los datos generales del pedido (ej: estado, nota, modalidad)
        // Usamos Object.keys para asegurarnos de que solo actualizamos los campos que vienen en la petición
        if (Object.keys(datosPedido).length > 0) {
            await pedido.update(datosPedido, { transaction: t });
        }

        // --- INICIO DE LA LÓGICA CORREGIDA PARA DETALLES ---
        // Solo si el cuerpo de la petición incluye un arreglo de 'detalles'
        if (detalles) {
            // 1. Obtiene los detalles que ya existen en la base de datos
            const detallesAntiguos = await DetallePedido.findAll({
                where: { pedidoId: id },
                transaction: t
            });

            // 2. Crea mapas para comparar fácilmente por productoId
            const mapaDetallesAntiguos = new Map(detallesAntiguos.map(d => [d.productoId, d]));
            const mapaDetallesNuevos = new Map(detalles.map(d => [d.productoId, d]));

            // 3. ELIMINAR: Busca productos que estaban antes pero ya no están en la nueva lista
            for (const [productoId, detalleAntiguo] of mapaDetallesAntiguos.entries()) {
                if (!mapaDetallesNuevos.has(productoId)) {
                    // El hook 'afterDestroy' se encargará de devolver la existencia
                    await detalleAntiguo.destroy({ transaction: t });
                }
            }
            
            // 4. ACTUALIZAR O CREAR: Recorre los detalles que vienen del frontend
            for (const detalleNuevo of detalles) {
                const detalleAntiguo = mapaDetallesAntiguos.get(detalleNuevo.productoId);

                if (detalleAntiguo) {
                    // El producto ya existía: Actualiza sus datos
                    // El hook 'afterUpdate' se encargará de ajustar la existencia según la diferencia de cantidad
                    await detalleAntiguo.update({
                        cantidad: detalleNuevo.cantidad,
                        notas: detalleNuevo.notas || null,
                        estado: detalleNuevo.estado || detalleAntiguo.estado // Mantiene el estado si no viene uno nuevo
                    }, { transaction: t });
                } else {
                    // El producto es nuevo en el pedido: Créalo
                    // El hook 'afterCreate' se encargará de restar la existencia inicial
                    await DetallePedido.create({
                        ...detalleNuevo,
                        pedidoId: id
                    }, { transaction: t });
                }
            }
        }
        // --- FIN DE LA LÓGICA CORREGIDA ---

        // Confirma todos los cambios en la base de datos
        await t.commit();

        // Devuelve el pedido completo y actualizado
        const pedidoActualizado = await Pedido.findByPk(id, {
            include: [
                { model: DetallePedido, include: [Producto] },
                Cliente,
                Empleado,
                { model: PedidoXMesa, required: false },
                { model: DireccionPedido, required: false }
            ]
        });
        res.json(pedidoActualizado);

    } catch (error) {
        await t.rollback();
        console.error('Error al actualizar pedido:', error);
        res.status(500).json({ error: 'Error al actualizar pedido', detalles: error.message });
    }
};

exports.deletePedido = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.query;
        const pedido = await Pedido.findByPk(id, { transaction: t });
        if (!pedido) {
            await t.rollback();
            return res.status(404).json({ error: 'Pedido no encontrado' });
        }

        const detallesCount = await DetallePedido.count({ where: { pedidoId: id }, transaction: t });

        if (detallesCount > 0) {
            await pedido.update({ estado: 'Anulado' }, { transaction: t });
            await t.commit();
            res.json({ message: 'El pedido tiene detalles asociados, se ha cambiado su estado a "Anulado".' });
        } else {
            await PedidoXMesa.destroy({ where: { pedidoId: id }, transaction: t });
            await DireccionPedido.destroy({ where: { pedidoId: id }, transaction: t });
            await pedido.destroy({ transaction: t });
            await t.commit();
            res.json({ message: 'Pedido eliminado correctamente.' });
        }
    } catch (error) {
        await t.rollback();
        console.error('Error al eliminar pedido:', error);
        res.status(500).json({ error: 'Error al eliminar el pedido', detalles: error.message });
    }
};