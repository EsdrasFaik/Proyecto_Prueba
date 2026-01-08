const { validationResult } = require('express-validator');
const UnidadMedida = require('../../models/recetas/unidadMedida');
const { sequelize } = require('../../config/database');
const { Sequelize } = require('sequelize');

exports.getUnidades = async (req, res) => {
    try {
        const unidades = await UnidadMedida.findAll({
            // Se añade la sección 'attributes' para incluir los nuevos campos calculados
            attributes: {
                include: [
                    [
                        // Subconsulta para verificar si la unidad se usa en alguna Receta
                        Sequelize.literal(`(
                            EXISTS (
                                SELECT 1 FROM recetas WHERE recetas.unidadMedidaId = UnidadMedida.id
                            )
                        )`),
                        'enUsoReceta' // Nuevo campo que será 1 o 0
                    ],
                    [
                        // Subconsulta para verificar si la unidad se usa en algún Artículo
                        Sequelize.literal(`(
                            EXISTS (
                                SELECT 1 FROM Articulos WHERE Articulos.UnidadMedidaId = UnidadMedida.id
                            )
                        )`),
                        'enUsoArticulo' // Nuevo campo que será 1 o 0
                    ],
                    [
                        // Subconsulta para verificar si la unidad se usa en alguna Conversión (como origen o destino)
                        Sequelize.literal(`(
                            EXISTS (
                                SELECT 1 FROM conversiones 
                                WHERE conversiones.unidadOrigenId = UnidadMedida.id OR conversiones.unidadDestinoId = UnidadMedida.id
                            )
                        )`),
                        'enUsoConversion' // Nuevo campo que será 1 o 0
                    ]
                ]
            },
            order: [['nombre', 'ASC']]
        });
        res.json(unidades);
    } catch (error) {
        console.error('Error al obtener unidades de medida:', error);
        res.status(500).json({ 
            error: 'Error al obtener unidades de medida', 
            detalles: error.message 
        });
    }
};

exports.getUnidadById = async (req, res) => {
    try {
        const unidad = await UnidadMedida.findByPk(req.query.id);
        res.json(unidad);
    } catch (error) {
        console.error('Error al obtener la unidad de medida:', error);
        res.status(500).json({ 
            error: 'Error al obtener la unidad de medida', 
            detalles: error.message 
        });
    }
};

exports.createUnidad = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const t = await sequelize.transaction();
    try {
        const { nombre, abreviatura, magnitud } = req.body;
        const nuevaUnidad = await UnidadMedida.create({ nombre, abreviatura, magnitud }, { transaction: t });
        
        await t.commit();
        res.status(201).json(nuevaUnidad);

    } catch (error) {
        await t.rollback();
        console.error('Error al crear la unidad de medida:', error);

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ 
                error: 'La unidad de medida o la abreviatura ya existen.', 
                detalles: error.message 
            });
        }
        res.status(500).json({ 
            error: 'Error al crear la unidad de medida', 
            detalles: error.message 
        });
    }
};

exports.updateUnidad = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const t = await sequelize.transaction();
    try {
        const unidad = await UnidadMedida.findByPk(req.query.id, { transaction: t });
        const { nombre, abreviatura, magnitud } = req.body;

        await unidad.update({ nombre, abreviatura, magnitud }, { transaction: t });
        await t.commit();

        res.json(unidad);

    } catch (error) {
        await t.rollback();
        console.error('Error al actualizar la unidad de medida:', error);

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ 
                error: 'El nombre o la abreviatura ya están en uso por otra unidad.', 
                detalles: error.message 
            });
        }
        res.status(500).json({ 
            error: 'Error al actualizar la unidad de medida', 
            detalles: error.message 
        });
    }
};

exports.deleteUnidad = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const unidad = await UnidadMedida.findByPk(req.query.id, { transaction: t });
        await unidad.destroy({ transaction: t });
        await t.commit();

        res.json({ message: 'Unidad de medida eliminada correctamente' });

    } catch (error) {
        await t.rollback();
        console.error('Error al eliminar la unidad de medida:', error);

        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(409).json({ 
                error: 'No se puede eliminar la unidad porque está en uso.', 
                detalles: error.message 
            });
        }
        res.status(500).json({ 
            error: 'Error al eliminar la unidad de medida', 
            detalles: error.message 
        });
    }
};