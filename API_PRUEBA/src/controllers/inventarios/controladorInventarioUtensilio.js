const Utensilio = require('../../models/utensilios/utensilio');
const InventarioFisicoUtensilio = require('../../models/inventarios/InventarioFisicoUtensilio');
const InventarioDetalleUtensilio = require('../../models/inventarios/InventarioDetalleUtensilio');
const InventarioAnuladoUtensilio = require('../../models/inventarios/inventarioAnuladoUtensilio');
const { validationResult } = require('express-validator');
const { sequelize } = require('../../config/database');

// Esta función ya era estructuralmente correcta. No necesita cambios.
exports.getInventariosUtensilios = async (req, res) => {
    try {
        const inventarios = await InventarioFisicoUtensilio.findAll({
            include: [
                {
                    model: InventarioDetalleUtensilio,
                    include: [
                        {
                            model: Utensilio,
                        }
                    ]
                },
                {
                    model: InventarioAnuladoUtensilio
                }
            ]
        });
        res.status(200).json(inventarios);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al listar inventarios de utensilios' });
    }    
};

// CORREGIDO: Ahora es idéntico al de productos.
exports.createInventarioUtensilio = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    
    const t = await sequelize.transaction();
    try {
        const { fecha, estado, detalles } = req.body;
        
        // Crear el inventario principal
        const nuevoInventario = await InventarioFisicoUtensilio.create(
            { fecha, estado },
            { transaction: t }
        );
        
        // Procesar los detalles del inventario
        if (detalles && Array.isArray(detalles)) {
            const detalleData = detalles.map((item) => ({
                utensilioId: item.utensilioId, // Campo específico de utensilio
                existenciaSistema: item.existenciaSistema,
                existenciaActual: item.existenciaActual,
                balance: item.balance,
                costo: item.costo,
                cierre: item.cierre,
                inventarioId: nuevoInventario.id,
                fecha, // Replicando la lógica del controlador de productos
                estado // Replicando la lógica del controlador de productos
            }));
            
            // Se elimina `individualHooks: true` para que se use el hook 'afterBulkCreate'
            await InventarioDetalleUtensilio.bulkCreate(detalleData, { 
                transaction: t
            });
        }
        
        await t.commit();
        res.status(201).json(nuevoInventario);
    } catch (error) {
        await t.rollback();
        console.error(error);
        res.status(500).json({ 
            error: 'Error al registrar el inventario de utensilios',
            details: error.message 
        });
    }
};


exports.inventarioAnuladoUtensilio = async (req, res) => {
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

        let inventarioAnulado = await InventarioAnuladoUtensilio.findOne({
            where: { inventarioId },
            transaction: t
        });
        
        if (inventarioAnulado) {

            await InventarioAnuladoUtensilio.update(
                { empleadoId, descripcion, fechaHora },
                { where: { inventarioId }, transaction: t }
            );
        } else {

            await InventarioAnuladoUtensilio.create(
                { inventarioId, empleadoId, descripcion, fechaHora },
                { transaction: t }
            );
        }
        

        await InventarioFisicoUtensilio.update(
            { estado: 'Anulada' },
            { where: { id: inventarioId }, transaction: t }
        );
        
        await t.commit();
        return res.status(200).json({ message: "Inventario de utensilios anulado correctamente" });
    } catch (error) {
        await t.rollback();
        console.error(error);
        return res.status(500).json({ 
            error: "Error al anular el inventario de utensilios",
            details: error.message 
        });
    }
};