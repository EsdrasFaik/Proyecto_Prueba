const { validationResult } = require('express-validator');
const { Op, Sequelize } = require('sequelize');
const { sequelize } = require('../../config/database');
const Reservacion = require('../../models/reservaciones/reservacion');
const Mesa = require('../../models/zonas/mesaZona');
const Zona = require('../../models/zonas/zona');
const Cliente = require('../../models/clientes/cliente');

exports.createReservacion = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const t = await sequelize.transaction();
    try {
        const { clienteId, fecha, hora_inicio, hora_fin, mesas } = req.body;

        // Verificar disponibilidad de mesas
        const mesasOcupadas = await Mesa.count({
            where: { id: { [Op.in]: mesas } },
            include: [{
                model: Reservacion,
                required: true,
                where: {
                    fecha: fecha,
                    estado: { [Op.in]: ['confirmada', 'pendiente'] },
                    [Op.or]: [
                        { hora_inicio: { [Op.between]: [hora_inicio, hora_fin] } },
                        { hora_fin: { [Op.between]: [hora_inicio, hora_fin] } },
                        { [Op.and]: [
                            { hora_inicio: { [Op.lte]: hora_inicio } },
                            { hora_fin: { [Op.gte]: hora_fin } }
                        ]}
                    ]
                }
            }]
        });

        if (mesasOcupadas > 0) {
            await t.rollback();
            return res.status(409).json({ error: 'Una o más de las mesas seleccionadas ya están reservadas en el horario solicitado.' });
        }

        const nuevaReservacion = await Reservacion.create({
            clienteId,
            fecha,
            hora_inicio,
            hora_fin,
            estado: 'pendiente'
        }, { transaction: t });

        await nuevaReservacion.addMesas(mesas, { transaction: t });
        await t.commit();

        const reservacionFinal = await Reservacion.findByPk(nuevaReservacion.id, {
            include: [Cliente, Mesa]
        });

        res.status(201).json(reservacionFinal);

    } catch (error) {
        await t.rollback();
        console.error('Error al crear la reservación:', error);
        res.status(500).json({ error: 'Error interno del servidor al crear la reservación.', detalles: error.message });
    }
};

exports.getReservaciones = async (req, res) => {
    try {
        const { clienteId, fechaInicio, fechaFin, estado } = req.query;
        const whereConditions = {};

        if (clienteId) whereConditions.clienteId = clienteId;
        if (estado) whereConditions.estado = estado;

        if (fechaInicio && fechaFin) {
            whereConditions.fecha = { [Op.between]: [fechaInicio, fechaFin] };
        } else if (fechaInicio) {
            whereConditions.fecha = { [Op.gte]: fechaInicio };
        } else if (fechaFin) {
            whereConditions.fecha = { [Op.lte]: fechaFin };
        }

        const reservaciones = await Reservacion.findAll({
            where: whereConditions,
            include: [
                {
                    model: Cliente,
                    attributes: ['primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido', 'nombreCompleto']
                },
                {
                    model: Mesa,
                    attributes: ['id', 'nombre_mostrar', 'codigo'],
                    through: { attributes: [] },
                    include: [
                        {
                            model: Zona,
                            attributes: ['id', 'nombre']
                        }
                    ]
                }
            ],
            order: [['fecha', 'DESC'], ['hora_inicio', 'ASC']]
        });

        res.json(reservaciones);

    } catch (error) {
        console.error('Error al obtener las reservaciones:', error);
        res.status(500).json({ error: 'Error interno del servidor.', detalles: error.message });
    }
};

exports.getReservacionById = async (req, res) => {
    try {
        const reservacion = await Reservacion.findByPk(req.query.id, {
            include: [
                {
                    model: Cliente,
                    attributes: ['id', 'nombreCompleto']
                },
                {
                    model: Mesa,
                    attributes: ['id', 'nombre_mostrar', 'codigo'],
                    through: { attributes: [] },
                    include: [
                        {
                            model: Zona,
                            attributes: ['id', 'nombre']
                        }
                    ]
                }
            ]
        });

        res.json(reservacion);

    } catch (error) {
        console.error('Error al obtener la reservación:', error);
        res.status(500).json({ error: 'Error interno del servidor.', detalles: error.message });
    }
};

exports.getReservacionesByCliente = async (req, res) => {
    try {
        const reservaciones = await Reservacion.findAll({
            where: { clienteId: req.query.clienteId },
            include: [
                {
                    model: Cliente,
                    attributes: ['id', 'nombreCompleto']
                },
                {
                    model: Mesa,
                    attributes: ['id', 'nombre_mostrar', 'codigo'],
                    through: { attributes: [] },
                    include: [
                        {
                            model: Zona,
                            attributes: ['id', 'nombre']
                        }
                    ]
                }
            ],
            order: [['fecha', 'DESC']]
        });

        res.json(reservaciones);

    } catch (error) {
        console.error('Error al obtener las reservaciones del cliente:', error);
        res.status(500).json({ error: 'Error interno del servidor.', detalles: error.message });
    }
};

// Obtener conteo general de reservaciones por estado
exports.getReservacionConteoGeneral = async (req, res) => {
    try {
        // Contar reservaciones por estado
        const conteoEstados = await Reservacion.findAll({
            attributes: [
                'estado',
                [Sequelize.fn('COUNT', Sequelize.col('estado')), 'cantidad']
            ],
            group: ['estado'],
            raw: true
        });

        const estadosBase = {
            pendiente: 0,
            confirmada: 0,
            cancelada: 0,
            finalizada: 0
        };

        // Llenar con los datos obtenidos
        conteoEstados.forEach(item => {
            if (estadosBase.hasOwnProperty(item.estado)) {
                estadosBase[item.estado] = parseInt(item.cantidad);
            }
        });

        res.status(200).json(estadosBase);
    } catch (error) {
        console.error("Error al obtener conteo general de reservaciones:", error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener conteo de reservaciones por cliente
exports.getReservacionConteoPorCliente = async (req, res) => {
    try {
        const { clienteId } = req.query;
        
        if (!clienteId) {
            return res.status(400).json({ error: "El clienteId es obligatorio." });
        }

        // Contar reservaciones por estado para un cliente específico
        const conteoEstados = await Reservacion.findAll({
            where: { clienteId: clienteId },
            attributes: [
                'estado',
                [Sequelize.fn('COUNT', Sequelize.col('estado')), 'cantidad']
            ],
            group: ['estado'],
            raw: true
        });

        const estadosBase = {
            pendiente: 0,
            confirmada: 0,
            cancelada: 0,
            finalizada: 0
        };

        // Llenar con los datos obtenidos
        conteoEstados.forEach(item => {
            if (estadosBase.hasOwnProperty(item.estado)) {
                estadosBase[item.estado] = parseInt(item.cantidad);
            }
        });

        res.status(200).json(estadosBase);
    } catch (error) {
        console.error("Error al obtener conteo de reservaciones por cliente:", error);
        res.status(500).json({ error: error.message });
    }
};

exports.updateReservacion = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.query;
        const { clienteId, fecha, hora_inicio, hora_fin, estado, mesas } = req.body;

        const reservacion = await Reservacion.findByPk(id, { transaction: t });

        if (mesas || fecha || hora_inicio || hora_fin) {
            const idsMesasNuevas = mesas || (await reservacion.getMesas({ joinTableAttributes: [] })).map(m => m.id);
            const fechaNueva = fecha || reservacion.fecha;
            const horaInicioNueva = hora_inicio || reservacion.hora_inicio;
            const horaFinNueva = hora_fin || reservacion.hora_fin;

            const mesasOcupadas = await Mesa.count({
                where: { id: { [Op.in]: idsMesasNuevas } },
                include: [{
                    model: Reservacion,
                    required: true,
                    where: {
                        id: { [Op.ne]: id },
                        fecha: fechaNueva,
                        estado: { [Op.in]: ['confirmada', 'pendiente'] },
                        [Op.or]: [
                            { hora_inicio: { [Op.between]: [horaInicioNueva, horaFinNueva] } },
                            { hora_fin: { [Op.between]: [horaInicioNueva, horaFinNueva] } },
                            { [Op.and]: [
                                { hora_inicio: { [Op.lte]: horaInicioNueva } }, 
                                { hora_fin: { [Op.gte]: horaFinNueva } }
                            ]}
                        ]
                    }
                }]
            });

            if (mesasOcupadas > 0) {
                await t.rollback();
                return res.status(409).json({ error: 'El nuevo horario o las mesas seleccionadas entran en conflicto con otra reservación.' });
            }
        }

        await reservacion.update({ clienteId, fecha, hora_inicio, hora_fin, estado }, { transaction: t });

        if (mesas && Array.isArray(mesas)) {
            await reservacion.setMesas(mesas, { transaction: t });
        }

        await t.commit();

        const reservacionActualizada = await Reservacion.findByPk(id, {
            include: [Cliente, Mesa]
        });

        res.json(reservacionActualizada);

    } catch (error) {
        await t.rollback();
        console.error('Error al actualizar la reservación:', error);
        res.status(500).json({ error: 'Error interno del servidor.', detalles: error.message });
    }
};

exports.cancelarReservacion = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const reservacion = await Reservacion.findByPk(req.query.id, { transaction: t });
        await reservacion.update({ estado: 'cancelada' }, { transaction: t });
        await t.commit();

        res.json({ message: 'La reservación ha sido cancelada correctamente.' });

    } catch (error) {
        await t.rollback();
        console.error('Error al cancelar la reservación:', error);
        res.status(500).json({ error: 'Error interno del servidor.', detalles: error.message });
    }
};