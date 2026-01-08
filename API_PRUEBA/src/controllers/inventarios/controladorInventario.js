const Productos = require('../../models/productos/producto');
const Categoria = require('../../models/productos/categoriaProducto');
const Inventario = require('../../models/inventarios/inventarioFisico');
const InventarioDetalle = require ('../../models/inventarios/inventarioDetalle')
const InventarioAnulado = require('../../models/inventarios/inventarioAnulado');
const { validationResult } = require('express-validator');
const { sequelize } = require('../../config/database');

exports.getInventarios = async (req, res) => {
    try {
        const inventarios = await Inventario.findAll({
            include: [
                {
                    model: InventarioDetalle,
                    include: [
                        {
                            model: Productos,
                        }
                    ]
                },
                {
                    model: InventarioAnulado
                }
            ]
        });
        res.status(200).json(inventarios);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al listar inventarios' });
    }    
};

exports.createInventario = async (req, res) => {
    // Validación previa
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    const t = await sequelize.transaction();
    try {
        const { fecha, estado, detalles } = req.body;
        const nuevoInventario = await Inventario.create(
            { fecha, estado },
            { transaction: t }
        );
        if (detalles && Array.isArray(detalles)) {
            const detalleData = detalles.map((item) => ({
                productoId: item.productoId,
                existenciaSistema: item.existenciaSistema,
                existenciaActual: item.existenciaActual,
                balance: item.balance,
                costo: item.costo,
                cierre: item.cierre,
                inventarioId: nuevoInventario.id,
                fecha,
                estado
            }));
            await InventarioDetalle.bulkCreate(detalleData, { transaction: t });
        }
        await t.commit();
        res.status(201).json(nuevoInventario);
    } catch (error) {
        await t.rollback();
        console.log(error);
        res.status(500).json({ error: 'Error al registrar el inventario' });
    }
};

exports.inventarioAnulado = async (req, res) => {
    // Validación previa
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    const { inventarioId, empleadoId, descripcion, fechaHora } = req.body;
    if (!inventarioId) {
        return res.status(400).json({ error: "El ID del inventario es obligatorio" });
    }
    const t = await sequelize.transaction();
    try {
        let inventarioAnulado = await InventarioAnulado.findOne({
            where: { inventarioId },
            transaction: t
        });
        if (inventarioAnulado) {
            await InventarioAnulado.update(
                { empleadoId, descripcion, fechaHora },
                { where: { inventarioId }, transaction: t }
            );
        } else {
            await InventarioAnulado.create(
                { inventarioId, empleadoId, descripcion, fechaHora },
                { transaction: t }
            );
        }
        await Inventario.update(
            { estado: 'Anulada' },
            { where: { id: inventarioId }, transaction: t }
        );
        await t.commit();
        return res.status(200).json({ message: "Inventario anulado correctamente" });
    } catch (error) {
        await t.rollback();
        return res.status(500).json({ error: error.message });
    }
};