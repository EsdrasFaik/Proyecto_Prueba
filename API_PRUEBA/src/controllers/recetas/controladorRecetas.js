const { validationResult } = require('express-validator');
const { Sequelize } = require('sequelize');
const Producto = require('../../models/productos/producto');
const Articulo = require('../../models/recetas/articulo');
const Receta = require('../../models/recetas/receta');
const DetalleReceta = require('../../models/recetas/detalleReceta');
const UnidadMedida = require('../../models/recetas/unidadMedida');
const { sequelize } = require('../../config/database');

exports.getRecetaById = async (req, res) => {
    try {
        const receta = await Receta.findOne({
            where: { id: req.query.id },
            include: [
                {
                    model: UnidadMedida,
                    attributes: ['id', 'nombre', 'abreviatura', 'magnitud']
                },
                {
                    model: DetalleReceta,
                    include: [
                        {
                            model: Articulo,
                            attributes: ['id', 'nombre', 'costo', 'tipo'],
                            include: [
                                {
                                    model: UnidadMedida,
                                    attributes: ['id', 'nombre', 'abreviatura', 'magnitud']
                                }
                            ]
                        },
                        {
                            model: UnidadMedida,
                            as: 'UnidadDetalle',
                            attributes: ['id', 'nombre', 'abreviatura', 'magnitud']
                        }
                    ]
                }
            ],
        });

        if (!receta) {
            return res.status(404).json({ error: 'Receta no encontrada' });
        }

        res.json(receta);

    } catch (error) {
        console.error('Error al obtener la receta:', error);
        res.status(500).json({ 
            error: 'Error al obtener la receta', 
            detalles: error.message 
        });
    }
};


exports.getRecetas = async (req, res) => {
    try {
        const recetas = await Receta.findAll({
            attributes: {
                include: [
                    [
                        Sequelize.literal(`(
                            SELECT COUNT(*) FROM Articulos WHERE Articulos.recetaId = Receta.id
                        )`),
                        'conteoArticulos'
                    ],
                    [
                        Sequelize.literal(`(
                            SELECT COUNT(*) FROM productos WHERE productos.recetaId = Receta.id
                        )`),
                        'conteoProductos'
                    ]
                ]
            },
            include: [
                // --- INICIO DE LA SECCIÓN AGREGADA ---
                {
                    model: UnidadMedida,
                    attributes: ['id', 'nombre', 'abreviatura']
                },
                // --- FIN DE LA SECCIÓN AGREGADA ---
                {
                    model: DetalleReceta,
                    include: [
                        {
                            model: Articulo,
                            attributes: ['id', 'nombre', 'costo', 'tipo'],
                            include: [
                                {
                                    model: UnidadMedida, 
                                    attributes: ['id', 'nombre', 'abreviatura']
                                }
                            ]
                        },
                        {
                            model: UnidadMedida,
                            as: 'UnidadDetalle', 
                            attributes: ['id', 'nombre', 'abreviatura']
                        }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        res.json(recetas);
    } catch (error) {
        console.error('Error al obtener recetas:', error);
        res.status(500).json({ 
            error: 'Error al obtener recetas', 
            detalles: error.message 
        });
    }
};

exports.createReceta = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const t = await sequelize.transaction();
    try {
        const { nombre, tipo, instrucciones, cantidad, unidadMedidaId, ingredientes } = req.body;

        // Crear la receta principal
        const nuevaReceta = await Receta.create({
            nombre,
            tipo,
            instrucciones,
            cantidad,
            unidadMedidaId
        }, { transaction: t });

        
        await DetalleReceta.bulkCreate(
            ingredientes.map(ing => ({
                recetaId: nuevaReceta.id,
                articuloId: ing.articuloId,
                cantidad: ing.cantidad,
                UnidadMedidaId: ing.unidadMedidaId
            })),
            { transaction: t }
        );

        await t.commit();


        const recetaCompleta = await Receta.findByPk(nuevaReceta.id, {
            include: [
                {
                    model: DetalleReceta,
                    include: [Articulo]
                },
                UnidadMedida
            ]
        });

        res.status(201).json(recetaCompleta);

    } catch (error) {
        await t.rollback();
        console.error('Error al crear receta:', error);
        res.status(500).json({
            error: 'Error al crear receta',
            detalles: error.message
        });
    }
};

exports.updateReceta = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const t = await sequelize.transaction();
    try {
        const { id } = req.query;
        const { nombre, tipo, instrucciones, cantidad, unidadMedidaId, ingredientes } = req.body;

        // Actualizar la receta principal
        const receta = await Receta.findByPk(id, { transaction: t });
        if (!receta) {
            await t.rollback();
            return res.status(404).json({ error: 'Receta no encontrada' });
        }

        await receta.update({
            nombre,
            tipo,
            instrucciones,
            cantidad,
            unidadMedidaId
        }, { transaction: t });

        // Eliminar los detalles antiguos
        await DetalleReceta.destroy({
            where: { recetaId: id },
            transaction: t
        });

        // Crear los nuevos detalles
        await DetalleReceta.bulkCreate(
            ingredientes.map(ing => ({
                recetaId: id,
                articuloId: ing.articuloId,
                cantidad: ing.cantidad,
                UnidadMedidaId: ing.unidadMedidaId
            })),
            { transaction: t }
        );

        // Confirmar la transacción
        await t.commit();

        // Obtener y devolver la receta actualizada (fuera de la transacción)
        const recetaActualizada = await Receta.findByPk(id, {
            include: [
                {
                    model: DetalleReceta,
                    include: [Articulo]
                },
                UnidadMedida
            ]
        });

        res.json(recetaActualizada);

    } catch (error) {
        // Solo hacer rollback si la transacción no ha terminado
        if (t && !t.finished) {
            await t.rollback();
        }
        console.error('Error al actualizar la receta:', error);
        res.status(500).json({
            error: 'Error al actualizar la receta',
            detalles: error.message
        });
    }
};

exports.deleteReceta = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.query;

        // Eliminar primero los detalles de la receta
        await DetalleReceta.destroy({
            where: { RecetaId: id },
            transaction: t
        });

        // Luego eliminar la receta principal
        const recetaEliminada = await Receta.destroy({
            where: { id: id },
            transaction: t
        });

        if (recetaEliminada === 0) {
            await t.rollback();
            return res.status(404).json({ error: 'Receta no encontrada' });
        }

        await t.commit();

        res.json({ message: 'Receta eliminada correctamente.' });

    } catch (error) {
        await t.rollback();
        console.error('Error al eliminar la receta:', error);
        res.status(500).json({
            error: 'Error al eliminar la receta',
            detalles: error.message
        });
    }
};