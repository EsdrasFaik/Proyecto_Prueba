const { validationResult } = require('express-validator');
const Articulo = require('../../models/recetas/articulo');
const { Sequelize } = require('sequelize');
const UnidadMedida = require('../../models/recetas/unidadMedida');
const { sequelize } = require('../../config/database');
const Receta = require('../../models/recetas/receta');
const DetalleReceta = require('../../models/recetas/detalleReceta');

exports.getArticulos = async (req, res) => {
    try {
        const articulos = await Articulo.findAll({
            order: [['nombre', 'ASC']],
            
            attributes: {
                include: [
                    [
                        Sequelize.literal(`(
                            SELECT COUNT(*) 
                            FROM detalle_recetas AS dr 
                            WHERE dr.articuloId = Articulo.id
                        )`),
                        'conteoUsoRecetas'
                    ]
                ]
            },

            include: [
                {
                    model: UnidadMedida,
                    attributes: ['id', 'nombre', 'abreviatura', 'magnitud'],
                    as: 'UnidadMedida' 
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
                            attributes: ['id', 'nombre', 'abreviatura']
                        }
                    ]
                }
            ]
        });
        res.json(articulos);
    } catch (error) {
        console.error('Error al obtener artículos:', error);
        res.status(500).json({
            error: 'Error al obtener artículos',
            detalles: error.message
        });
    }
};

exports.getArticuloById = async (req, res) => {
    try {
        const articulo = await Articulo.findByPk(req.query.id, {
            include: [{
                model: UnidadMedida,
                attributes: ['id', 'nombre', 'abreviatura', 'magnitud']
            }],
            include: [{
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
            }]
        });
        res.json(articulo);
    } catch (error) {
        console.error('Error al obtener el artículo:', error);
        res.status(500).json({
            error: 'Error al obtener el artículo',
            detalles: error.message
        });
    }
};

exports.createArticulo = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const t = await sequelize.transaction();
    try {
        const { nombre, costo, tipo = 'Comprado', existencia = 0, estado = 'Activo', UnidadMedidaId } = req.body;

        const nuevoArticulo = await Articulo.create({
            nombre,
            costo,
            tipo,
            existencia,
            estado,
            UnidadMedidaId
        }, { transaction: t });

        await t.commit();

        const articuloCompleto = await Articulo.findByPk(nuevoArticulo.id, {
            include: [UnidadMedida]
        });

        res.status(201).json(articuloCompleto);

    } catch (error) {
        await t.rollback();
        console.error('Error al crear el artículo:', error);

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                error: 'El nombre del artículo ya existe.',
                detalles: error.message
            });
        }
        res.status(500).json({
            error: 'Error al crear el artículo',
            detalles: error.message
        });
    }
};

exports.updateArticulo = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const t = await sequelize.transaction();
    try {
        const articulo = await Articulo.findByPk(req.query.id, { transaction: t });
        const { nombre, costo, tipo, existencia, estado, UnidadMedidaId, recetaId } = req.body;

        await articulo.update({
            nombre,
            costo,
            tipo,
            existencia,
            estado,
            UnidadMedidaId,
            recetaId
        }, { transaction: t });

        await t.commit();

        const articuloActualizado = await Articulo.findByPk(articulo.id, {
            include: [UnidadMedida]
        });

        res.json(articuloActualizado);

    } catch (error) {
        await t.rollback();
        console.error('Error al actualizar el artículo:', error);

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                error: 'El nombre del artículo ya está en uso.',
                detalles: error.message
            });
        }
        res.status(500).json({
            error: 'Error al actualizar el artículo',
            detalles: error.message
        });
    }
};

exports.deleteArticulo = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const articulo = await Articulo.findByPk(req.query.id, { transaction: t });
        await articulo.destroy({ transaction: t });
        await t.commit();

        res.json({ message: 'Artículo eliminado correctamente.' });

    } catch (error) {
        await t.rollback();
        console.error('Error al eliminar el artículo:', error);

        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(409).json({
                error: 'No se puede eliminar el artículo porque está siendo utilizado en una o más recetas.',
                detalles: error.message
            });
        }
        res.status(500).json({
            error: 'Error al eliminar el artículo',
            detalles: error.message
        });
    }
};