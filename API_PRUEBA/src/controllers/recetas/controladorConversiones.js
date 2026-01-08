const Conversion = require('../../models/recetas/conversion');
const UnidadMedida = require('../../models/recetas/unidadMedida');
const { sequelize } = require('../../config/database');
const { Op } = require('sequelize');

exports.getConversiones = async (req, res) => {
    try {
        const conversiones = await Conversion.findAll({
            include: [
                {
                    model: UnidadMedida,
                    as: 'unidadOrigen',
                    attributes: ['id', 'nombre', 'abreviatura', 'magnitud']
                },
                {
                    model: UnidadMedida,
                    as: 'unidadDestino',
                    attributes: ['id', 'nombre', 'abreviatura', 'magnitud']
                }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.json(conversiones);
    } catch (error) {
        console.error('Error al obtener conversiones:', error);
        res.status(500).json({ 
            error: 'Error al obtener las conversiones', 
            detalles: error.message 
        });
    }
};

exports.getConversionById = async (req, res) => {
    try {
        const { id } = req.query;
        const conversion = await Conversion.findByPk(id, {
            include: [
                {
                    model: UnidadMedida,
                    as: 'unidadOrigen',
                    attributes: ['id', 'nombre', 'abreviatura']
                },
                {
                    model: UnidadMedida,
                    as: 'unidadDestino',
                    attributes: ['id', 'nombre', 'abreviatura']
                }
            ]
        });

        if (!conversion) {
            return res.status(404).json({ error: 'Conversión no encontrada' });
        }
        res.json(conversion);
    } catch (error) {
        console.error('Error al obtener conversión:', error);
        res.status(500).json({ 
            error: 'Error al obtener la conversión', 
            detalles: error.message 
        });
    }
};

exports.createConversion = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { unidadOrigenId, unidadDestinoId, factor } = req.body;

        // Validar que no sea la misma unidad
        if (unidadOrigenId === unidadDestinoId) {
            await t.rollback();
            return res.status(400).json({ 
                error: 'No se puede crear conversión entre la misma unidad' 
            });
        }

        // Validar factor positivo
        if (factor <= 0) {
            await t.rollback();
            return res.status(400).json({ 
                error: 'El factor de conversión debe ser mayor que cero' 
            });
        }

        // Verificar existencia de unidades
        const [origen, destino] = await Promise.all([
            UnidadMedida.findByPk(unidadOrigenId, { transaction: t }),
            UnidadMedida.findByPk(unidadDestinoId, { transaction: t })
        ]);

        if (!origen || !destino) {
            await t.rollback();
            return res.status(404).json({ 
                error: 'Unidad de medida no encontrada',
                detalles: {
                    origenExiste: !!origen,
                    destinoExiste: !!destino
                }
            });
        }

        // Verificar conversión duplicada
        const existeConversion = await Conversion.findOne({
            where: {
                [Op.or]: [
                    { unidadOrigenId, unidadDestinoId },
                    { unidadOrigenId: unidadDestinoId, unidadDestinoId: unidadOrigenId }
                ]
            },
            transaction: t
        });

        if (existeConversion) {
            await t.rollback();
            return res.status(409).json({ 
                error: 'Ya existe una conversión entre estas unidades',
                conversionExistente: {
                    id: existeConversion.id,
                    origen: existeConversion.unidadOrigenId,
                    destino: existeConversion.unidadDestinoId,
                    factor: existeConversion.factor
                }
            });
        }

        // Crear la nueva conversión
        const nuevaConversion = await Conversion.create({
            unidadOrigenId,
            unidadDestinoId,
            factor
        }, { transaction: t });

        await t.commit();
        res.status(201).json(nuevaConversion);
    } catch (error) {
        await t.rollback();
        console.error('Error al crear conversión:', error);
        res.status(500).json({ 
            error: 'Error al crear la conversión', 
            detalles: error.message 
        });
    }
};

exports.updateConversion = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.query;
        const { factor, unidadOrigenId, unidadDestinoId } = req.body;

        // Validar factor positivo
        if (factor <= 0) {
            await t.rollback();
            return res.status(400).json({ 
                error: 'El factor de conversión debe ser mayor que cero' 
            });
        }

        const conversion = await Conversion.findByPk(id, { transaction: t });
        if (!conversion) {
            await t.rollback();
            return res.status(404).json({ error: 'Conversión no encontrada' });
        }

        await conversion.update({ factor, unidadOrigenId, unidadDestinoId }, { transaction: t });
        await t.commit();
        
        res.json(conversion);
    } catch (error) {
        await t.rollback();
        console.error('Error al actualizar conversión:', error);
        res.status(500).json({ 
            error: 'Error al actualizar la conversión', 
            detalles: error.message 
        });
    }
};

exports.deleteConversion = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.query;
        const conversion = await Conversion.findByPk(id, { transaction: t });
        
        if (!conversion) {
            await t.rollback();
            return res.status(404).json({ error: 'Conversión no encontrada' });
        }

        await conversion.destroy({ transaction: t });
        await t.commit();
        
        res.json({ message: 'Conversión eliminada correctamente' });
    } catch (error) {
        await t.rollback();
        console.error('Error al eliminar conversión:', error);
        res.status(500).json({ 
            error: 'Error al eliminar la conversión', 
            detalles: error.message 
        });
    }
};