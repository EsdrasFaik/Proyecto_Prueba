const { validationResult } = require('express-validator');
const { Op, Sequelize } = require('sequelize');
const Mesa = require('../../models/zonas/mesaZona');
const Zona = require('../../models/zonas/zona');
const { sequelize } = require('../../config/database');


exports.createMesa = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const t = await sequelize.transaction();
    try {
        const { 
            zonaId, 
            codigo, 
            nombre_mostrar, 
            capacidad, 
            ubicacion_x, 
            ubicacion_y, 
            estado = 'libre', 
            habilitado = 'habilitada', 
            notas 
        } = req.body;

        const mesa = await Mesa.create({
            zonaId,
            codigo,
            nombre_mostrar,
            capacidad,
            ubicacion_x,
            ubicacion_y,
            estado,
            habilitado,
            notas
        }, { transaction: t });

        await t.commit();
        res.status(201).json(mesa);
    } catch (error) {
        await t.rollback();
        console.error('Error al crear mesa:', error);
        res.status(500).json({ 
            error: 'Error al crear la mesa', 
            detalles: error.message 
        });
    }
};

exports.getMesas = async (req, res) => {
    try {
        const { 
            zonaId, 
            codigo, 
            estado, 
            habilitado, 
            capacidad_min, 
            capacidad_max 
        } = req.query;
        
        const whereConditions = {};
        const includeConditions = [];

        if (zonaId) whereConditions.zonaId = zonaId;
        if (codigo) whereConditions.codigo = { [Op.like]: `%${codigo}%` };
        if (estado) whereConditions.estado = estado;
        if (habilitado) whereConditions.habilitado = habilitado;
        
        if (capacidad_min) {
            whereConditions.capacidad = { 
                ...whereConditions.capacidad, 
                [Op.gte]: parseInt(capacidad_min) 
            };
        }
        
        if (capacidad_max) {
            whereConditions.capacidad = { 
                ...whereConditions.capacidad, 
                [Op.lte]: parseInt(capacidad_max) 
            };
        }

        if (req.query.incluirZona === 'true') {
            includeConditions.push({
                model: Zona,
                attributes: ['id', 'nombre', 'descripcion']
            });
        }

        const mesas = await Mesa.findAll({ 
            where: whereConditions,
            include: includeConditions,
            attributes: {
                include: [
                    [
                        Sequelize.literal(`(
                            SELECT COUNT(*)
                            FROM pedidos_x_mesa AS pm
                            JOIN pedidos AS p ON pm.pedidoId = p.id
                            WHERE pm.mesaId = Mesa.id
                        )`), 
                        'pedidos'
                    ],
                    [
                        Sequelize.literal(`(
                            SELECT COUNT(*)
                            FROM reservaciones_mesas AS rm
                            JOIN reservaciones AS r ON rm.reservacionId = r.id
                            WHERE rm.mesaId = Mesa.id
                        )`),
                        'reservaciones'
                    ]
                ]
            },
            order: [['codigo', 'ASC']]
        });

        res.json(mesas);
    } catch (error) {
        console.error('Error al obtener mesas:', error);
        res.status(500).json({ 
            error: 'Error al obtener las mesas', 
            detalles: error.message 
        });
    }
};

exports.getMesaById = async (req, res) => {
    try {
        const mesa = await Mesa.findByPk(req.query.id, {
            include: [{
                model: Zona,
                attributes: ['id', 'nombre', 'descripcion']
            }]
        });
        
        res.json(mesa);
    } catch (error) {
        console.error('Error al obtener mesa:', error);
        res.status(500).json({ 
            error: 'Error al obtener la mesa', 
            detalles: error.message 
        });
    }
};

exports.updateMesa = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const t = await sequelize.transaction();
    try {
        const { 
            zonaId, 
            codigo, 
            nombre_mostrar, 
            capacidad, 
            ubicacion_x, 
            ubicacion_y, 
            estado, 
            habilitado, 
            notas 
        } = req.body;

        const mesa = await Mesa.findByPk(req.query.id, { transaction: t });

        await mesa.update({
            zonaId: zonaId !== undefined ? zonaId : mesa.zonaId,
            codigo: codigo !== undefined ? codigo : mesa.codigo,
            nombre_mostrar: nombre_mostrar !== undefined ? nombre_mostrar : mesa.nombre_mostrar,
            capacidad: capacidad !== undefined ? capacidad : mesa.capacidad,
            ubicacion_x: ubicacion_x !== undefined ? ubicacion_x : mesa.ubicacion_x,
            ubicacion_y: ubicacion_y !== undefined ? ubicacion_y : mesa.ubicacion_y,
            estado: estado !== undefined ? estado : mesa.estado,
            habilitado: habilitado !== undefined ? habilitado : mesa.habilitado,
            notas: notas !== undefined ? notas : mesa.notas
        }, { transaction: t });

        await t.commit();
        res.json(mesa);
    } catch (error) {
        await t.rollback();
        console.error('Error al actualizar mesa:', error);
        res.status(500).json({ 
            error: 'Error al actualizar la mesa', 
            detalles: error.message 
        });
    }
};

exports.deleteMesa = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const mesa = await Mesa.findByPk(req.query.id, { transaction: t });
        await mesa.destroy({ transaction: t });
        await t.commit();

        res.json({ message: 'Mesa eliminada correctamente' });
    } catch (error) {
        await t.rollback();
        console.error('Error al eliminar mesa:', error);
        res.status(500).json({ 
            error: 'Error al eliminar la mesa', 
            detalles: error.message 
        });
    }
};

