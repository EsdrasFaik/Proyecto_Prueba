const Articulo = require('../../models/recetas/articulo');
const Inventario = require('../../models/inventarios/inventarioFisicoArticulo');
const InventarioDetalle = require('../../models/inventarios/inventarioDetalleArticulo');
const InventarioAnulado = require('../../models/inventarios/InventarioAnuladoArticulo');
const Empleado = require('../../models/empleados/empleado');
const { validationResult } = require('express-validator');
const { sequelize } = require('../../config/database');
const UnidadMedida = require('../../models/recetas/unidadMedida');

exports.getInventariosArticulo = async (req, res) => {
    try {
        const inventarios = await Inventario.findAll({
            include: [
                {
                    model: InventarioDetalle,
                    include: [
                        {
                            model: Articulo,
                            include: [
                                {
                                    model: UnidadMedida,
                                }
                            ]
                        }
                    ]
                },
                {
                    model: InventarioAnulado,
                    include: [
                        {
                            model: Empleado
                        }
                    ]
                }
            ],
            order: [['fecha', 'DESC']]
        });
        res.status(200).json(inventarios);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al listar los inventarios de artículos' });
    }
};

exports.createInventarioArticulo = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }

    const t = await sequelize.transaction();
    try {
        const { fecha, detalles } = req.body;

        const nuevoInventario = await Inventario.create(
            { fecha, estado: 'Activo' },
            { transaction: t }
        );

        if (detalles && Array.isArray(detalles) && detalles.length > 0) {
            const detalleData = detalles.map((item) => ({
                articuloId: item.articuloId,
                existenciaSistema: item.existenciaSistema,
                existenciaActual: item.existenciaActual,
                balance: item.balance,
                costo: item.costo,
                cierre: item.cierre,
                inventarioId: nuevoInventario.id,
            }));

            // CORRECCIÓN: Se eliminó individualHooks: true
            await InventarioDetalle.bulkCreate(detalleData, { transaction: t });
        }

        await t.commit();
        res.status(201).json(nuevoInventario);
    } catch (error) {
        await t.rollback();
        console.log(error);
        res.status(500).json({ error: 'Error al registrar el inventario de artículos' });
    }
};

exports.inventarioAnuladoArticulo = async (req, res) => {
    // Validación previa
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }

    // 1. Se añade 'fechaHora' para que coincida con la función de productos
    const { inventarioId, empleadoId, descripcion, fechaHora } = req.body;

    if (!inventarioId) {
        return res.status(400).json({ error: "El ID del inventario es obligatorio" });
    }

    const t = await sequelize.transaction();
    try {
        // 2. Se reemplaza la lógica anterior con la de "upsert"
        let inventarioAnulado = await InventarioAnulado.findOne({
            where: { inventarioId },
            transaction: t
        });

        if (inventarioAnulado) {
            // Si ya existe un registro de anulación, lo actualiza
            await InventarioAnulado.update(
                { empleadoId, descripcion, fechaHora },
                { where: { inventarioId }, transaction: t }
            );
        } else {
            // Si no existe, lo crea
            await InventarioAnulado.create(
                { inventarioId, empleadoId, descripcion, fechaHora },
                { transaction: t }
            );
        }

        // 3. Se actualiza el estado del inventario principal (igual que antes)
        await Inventario.update(
            { estado: 'Anulada' },
            { where: { id: inventarioId }, transaction: t }
        );

        await t.commit();
        return res.status(200).json({ message: "Inventario de artículos anulado correctamente" });
    } catch (error) {
        await t.rollback();
        console.error(error);
        return res.status(500).json({ error: error.message });
    }
};