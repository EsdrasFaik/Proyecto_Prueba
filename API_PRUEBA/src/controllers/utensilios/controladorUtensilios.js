const { validationResult } = require('express-validator');
const { sequelize } = require('../../config/database');
const Utensilio = require('../../models/utensilios/utensilio');

exports.getUtensilios = async (req, res) => {
    try {
        const utensilios = await Utensilio.findAll({
            order: [['nombre', 'ASC']]
        });
        res.json(utensilios);
    } catch (error) {
        console.error('Error al obtener utensilios:', error);
        res.status(500).json({
            error: 'Error al obtener utensilios',
            detalles: error.message
        });
    }
};

exports.getUtensilioById = async (req, res) => {
    try {
        const utensilio = await Utensilio.findByPk(req.query.id);
        if (!utensilio) {
            return res.status(404).json({ error: 'Utensilio no encontrado' });
        }
        res.json(utensilio);
    } catch (error) {
        console.error('Error al obtener el utensilio:', error);
        res.status(500).json({
            error: 'Error al obtener el utensilio',
            detalles: error.message
        });
    }
};

exports.createUtensilio = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const t = await sequelize.transaction();
    try {
        const { nombre, descripcion, existencia, costoUnitario, estado = 'Activo' } = req.body;

        const nuevoUtensilio = await Utensilio.create({
            nombre,
            descripcion,
            existencia,
            costoUnitario,
            estado
        }, { transaction: t });

        await t.commit();
        res.status(201).json(nuevoUtensilio);

    } catch (error) {
        await t.rollback();
        console.error('Error al crear el utensilio:', error);

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                error: 'El nombre del utensilio ya existe.',
                detalles: error.message
            });
        }
        res.status(500).json({
            error: 'Error al crear el utensilio',
            detalles: error.message
        });
    }
};

exports.updateUtensilio = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const t = await sequelize.transaction();
    try {
        const utensilio = await Utensilio.findByPk(req.query.id, { transaction: t });
        if (!utensilio) {
            await t.rollback();
            return res.status(404).json({ error: 'Utensilio no encontrado' });
        }

        const { nombre, descripcion, existencia, costoUnitario, estado } = req.body;

        await utensilio.update({
            nombre,
            descripcion,
            existencia,
            costoUnitario,
            estado
        }, { transaction: t });

        await t.commit();
        res.json(utensilio);

    } catch (error) {
        await t.rollback();
        console.error('Error al actualizar el utensilio:', error);

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                error: 'El nombre del utensilio ya está en uso.',
                detalles: error.message
            });
        }
        res.status(500).json({
            error: 'Error al actualizar el utensilio',
            detalles: error.message
        });
    }
};

exports.deleteUtensilio = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const utensilio = await Utensilio.findByPk(req.query.id, { transaction: t });
        if (!utensilio) {
            await t.rollback();
            return res.status(404).json({ error: 'Utensilio no encontrado' });
        }

        await utensilio.destroy({ transaction: t });
        await t.commit();

        res.json({ message: 'Utensilio eliminado correctamente.' });

    } catch (error) {
        await t.rollback();
        console.error('Error al eliminar el utensilio:', error);

        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(409).json({
                error: 'No se puede eliminar el utensilio porque está siendo utilizado en otros registros.',
                detalles: error.message
            });
        }
        res.status(500).json({
            error: 'Error al eliminar el utensilio',
            detalles: error.message
        });
    }
};