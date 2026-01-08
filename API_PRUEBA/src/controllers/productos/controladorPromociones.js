const { validationResult } = require('express-validator');
const { Op } = require('sequelize');
const Promocion = require('../../models/productos/promociones');
const ProductoPromocion = require('../../models/productos/promocionesProductos');
const Producto = require('../../models/productos/producto');
const ProductoImagen = require('../../models/productos/imagenProducto');
const { sequelize } = require('../../config/database');

// Helper para validar productos
const validarProducto = async (productoId, t) => {
    const producto = await Producto.findByPk(productoId, { transaction: t });
    if (!producto) throw new Error(`El producto con ID ${productoId} no existe.`);
};

exports.createPromocion = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const t = await sequelize.transaction();
    try {
        const { productosPromocion, dias, ...promocionData } = req.body;

        // Procesar días de la promoción
        const diasParaGuardar = Array.isArray(dias) ? dias.join(",") : dias || "Lunes,Martes,Miercoles,Jueves,Viernes,Sabado,Domingo";

        // Crear la promoción
        const promocion = await Promocion.create({
            ...promocionData,
            dias: diasParaGuardar,
            estado: promocionData.estado || 'Activa'
        }, { transaction: t });

        // Procesar productos de la promoción
        if (productosPromocion && productosPromocion.length > 0) {
            const productosIds = productosPromocion.map(item => item.productoId);
            
            // 1. Validar todos los productos primero
            for (const productoId of productosIds) {
                await validarProducto(productoId, t);
            }

            // 2. Actualizar estado de los productos a 'Activo'
            await Producto.update(
                { promocion: 'Activo' },
                {
                    where: { id: { [Op.in]: productosIds } },
                    transaction: t
                }
            );

            // 3. Crear las relaciones en ProductoPromocion
            await ProductoPromocion.bulkCreate(
                productosPromocion.map(item => ({
                    promocionId: promocion.id,
                    productoId: item.productoId,
                    cantidad: item.cantidad ?? 1,
                    precioPromocional: item.precioPromocional,
                    porcentajeDescuento: item.porcentajeDescuento
                })),
                { transaction: t }
            );
        }

        // Obtener la promoción completa con sus productos para la respuesta
        const promocionCompleta = await Promocion.findByPk(promocion.id, {
            include: [{
                model: ProductoPromocion,
                include: [{
                    model: Producto,
                    include: [ProductoImagen],
                    attributes: ['id', 'nombre', 'precio', 'promocion'] // Incluir estado de promoción
                }]
            }],
            transaction: t
        });

        await t.commit();
        res.status(201).json(promocionCompleta);

    } catch (error) {
        await t.rollback();
        console.error('Error al crear promoción:', error);
        res.status(500).json({
            error: 'Error al crear la promoción',
            detalles: error.message
        });
    }
};

exports.getPromociones = async (req, res) => {
    try {
        const promociones = await Promocion.findAll({
            include: [{
                model: ProductoPromocion,
                include: [{
                    model: Producto,
                    include: [ProductoImagen] // Incluir imágenes de producto
                }]
            }]
        });
        res.json(promociones);
    } catch (error) {
        console.error('Error al obtener promociones:', error);
        res.status(500).json({ 
            error: 'Error al obtener las promociones', 
            detalles: error.message 
        });
    }
};

exports.getPromocionById = async (req, res) => {
    try {
        const promocion = await Promocion.findByPk(req.query.id, {
            include: [{
                model: ProductoPromocion,
                include: [{
                    model: Producto,
                    include: [ProductoImagen] // Incluir imágenes de producto
                }]
            }]
        });
        res.json(promocion);
    } catch (error) {
        console.error('Error al obtener promoción:', error);
        res.status(500).json({
            error: 'Error al obtener la promoción',
            detalles: error.message
        });
    }
};

exports.updatePromocion = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const t = await sequelize.transaction();
    try {
        const { id } = req.query;
        const { productosPromocion, dias, ...promocionData } = req.body;

        // Obtener la promoción actual con sus productos asociados
        const promocion = await Promocion.findByPk(id, {
            include: [{
                model: ProductoPromocion,
                include: [Producto]
            }],
            transaction: t
        });

        // Procesar días de la promoción
        if (dias !== undefined) {
            promocionData.dias = Array.isArray(dias) ? dias.join(",") : dias;
        }

        // Actualizar datos básicos de la promoción
        await promocion.update(promocionData, { transaction: t });

        // Procesar productos de la promoción si vienen en el request
        if (productosPromocion) {
            const currentItems = promocion.ProductoPromocions || [];
            const existingAssociationsMap = new Map(
                currentItems.map(item => [`${item.promocionId}-${item.productoId}`, item])
            );

            const processedKeys = new Set();
            const productosParaActivar = new Set();
            const productosParaDesactivar = new Set(currentItems.map(item => item.productoId));

            // Procesar productos que vienen en el request
            for (const item of productosPromocion) {
                const key = `${promocion.id}-${item.productoId}`;
                
                // Validar que el producto exista
                await validarProducto(item.productoId, t);

                if (existingAssociationsMap.has(key)) {
                    // Actualizar producto existente
                    const existingItem = existingAssociationsMap.get(key);
                    await existingItem.update({
                        cantidad: item.cantidad ?? existingItem.cantidad,
                        precioPromocional: item.precioPromocional,
                        porcentajeDescuento: item.porcentajeDescuento
                    }, { transaction: t });
                    
                    // Quitar de la lista de productos a desactivar
                    productosParaDesactivar.delete(item.productoId);
                } else {
                    // Crear nueva asociación
                    await ProductoPromocion.create({
                        promocionId: promocion.id,
                        productoId: item.productoId,
                        cantidad: item.cantidad ?? 1,
                        precioPromocional: item.precioPromocional,
                        porcentajeDescuento: item.porcentajeDescuento
                    }, { transaction: t });
                    
                    // Agregar a la lista de productos a activar
                    productosParaActivar.add(item.productoId);
                }
                processedKeys.add(key);
            }

            // Actualizar estados de los productos
            // 1. Desactivar productos que ya no están en la promoción
            if (productosParaDesactivar.size > 0) {
                await Producto.update(
                    { promocion: 'Inactivo' },
                    {
                        where: { id: { [Op.in]: Array.from(productosParaDesactivar) } },
                        transaction: t
                    }
                );

                // Eliminar las relaciones de promoción
                await ProductoPromocion.destroy({
                    where: {
                        promocionId: promocion.id,
                        productoId: { [Op.in]: Array.from(productosParaDesactivar) }
                    },
                    transaction: t
                });
            }

            // 2. Activar productos nuevos en la promoción
            if (productosParaActivar.size > 0) {
                await Producto.update(
                    { promocion: 'Activo' },
                    {
                        where: { id: { [Op.in]: Array.from(productosParaActivar) } },
                        transaction: t
                    }
                );
            }
        }

        // Obtener la promoción actualizada para devolverla
        const promocionActualizada = await Promocion.findByPk(promocion.id, {
            include: [{
                model: ProductoPromocion,
                include: [{
                    model: Producto,
                    include: [ProductoImagen],
                    attributes: ['id', 'nombre', 'precio', 'promocion']
                }]
            }],
            transaction: t
        });

        await t.commit();
        res.json(promocionActualizada);

    } catch (error) {
        await t.rollback();
        console.error('Error al actualizar promoción:', error);
        res.status(500).json({
            error: 'Error al actualizar la promoción',
            detalles: error.message
        });
    }
};

exports.deletePromocion = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const promocion = await Promocion.findByPk(req.query.id, {
            include: [ProductoPromocion],
            transaction: t
        });

        // Eliminar productos asociados primero
        if (promocion.ProductoPromocions && promocion.ProductoPromocions.length > 0) {
            await ProductoPromocion.destroy({
                where: { promocionId: promocion.id },
                transaction: t
            });
        }

        await promocion.destroy({ transaction: t });
        await t.commit();

        res.json({ message: 'Promoción eliminada correctamente' });
    } catch (error) {
        await t.rollback();
        console.error('Error al eliminar promoción:', error);
        res.status(500).json({
            error: 'Error al eliminar la promoción',
            detalles: error.message
        });
    }
};