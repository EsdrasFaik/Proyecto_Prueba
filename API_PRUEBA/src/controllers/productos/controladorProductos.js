const { validationResult } = require('express-validator');
const { Op, Sequelize } = require('sequelize');
const Producto = require('../../models/productos/producto');
const Promocion = require('../../models/productos/promociones');
const ProductoPromocion = require('../../models/productos/promocionesProductos');
const ProductoImagen = require('../../models/productos/imagenProducto');
const Categoria = require('../../models/productos/categoriaProducto');
const Combo = require('../../models/productos/comboProducto');
const Receta = require('../../models/recetas/receta');
const { sequelize } = require('../../config/database');

const fs = require('fs');
const path = require('path');



exports.getProductos = async (req, res) => {
    try {
        const productos = await Producto.findAll({

            attributes: {

                include: [

                    [
                        Sequelize.literal('(SELECT COUNT(*) FROM `detalle_pedidos` WHERE `detalle_pedidos`.`productoId` = `Producto`.`id`)'),
                        'pedidosCount'
                    ]
                ]
            },

            include: [
                {
                    model: Categoria,
                    attributes: ['id', 'Categoria']
                },
                {
                    model: ProductoImagen,
                    attributes: ['id', 'imagen', 'createdAt']
                },
                {
                    model: Combo,
                    include: [
                        {
                            model: Producto,
                            as: 'ProductoComponente', 
                            attributes: ['id', 'nombre', 'codigo'] 
                        }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        res.json(productos);
    } catch (error) {
        console.error('Error al obtener productos:', error);
        res.status(500).json({ error: 'Error al obtener productos', detalles: error.message });
    }
};

exports.getProductoById = async (req, res) => {
    try {
        const { id } = req.query;
        
        const producto = await Producto.findByPk(id, {
            include: [
                {
                    model: Categoria,
                    attributes: ['id', 'Categoria']
                },
                {
                    model: ProductoImagen,
                    attributes: ['id', 'imagen', 'createdAt'],
                },
                {
                    model: Combo,
                    include: [
                        {
                            model: Producto,
                            as: 'ProductoComponente', 
                            attributes: ['id', 'nombre', 'codigo'] 
                        }
                    ]
                },
                {
                    model: Promocion,
                    as: 'promocionesAplicables',
                    through: {
                        model: ProductoPromocion,
                        attributes: ['precioPromocional', 'porcentajeDescuento']
                    },
                    required: false,
                    where: {
                        estado: 'Activa'
                    }
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        if (!producto) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        res.json(producto);
    } catch (error) {
        console.error('Error al obtener producto:', error);
        res.status(500).json({ error: 'Error al obtener producto', detalles: error.message });
    }
};

exports.getProductosElaborados = async (req, res) => {
    try {
        const productos = await Producto.findAll({
            where: {
                tipo: 'Elaborado'
            },
            include: [
                {
                    model: Categoria,
                    attributes: ['id', 'Categoria']
                },
                {
                    model: ProductoImagen,
                    attributes: ['id', 'imagen', 'createdAt']
                },
                {
                    model: Receta,
                    model: Combo,
                    include: [
                        {
                            model: Producto,
                            as: 'ProductoComponente', 
                            attributes: ['id', 'nombre', 'codigo'] 
                        }
                    ]
                },
                {
                    model: Receta,
                    attributes: ['id', 'nombre']
                },
            ],
            order: [['createdAt', 'DESC']]
        });

        res.json(productos);
    } catch (error) {
        console.error('Error al obtener productos elaborados:', error);
        res.status(500).json({ 
            error: 'Error al obtener productos elaborados', 
            detalles: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

exports.getProductosServicios = async (req, res) => {
    try {
        const productos = await Producto.findAll({
            where: {
                tipo: 'Servicio'
            },
            include: [
                {
                    model: Categoria,
                    attributes: ['id', 'Categoria']
                },
                {
                    model: ProductoImagen,
                    attributes: ['id', 'imagen', 'createdAt']
                },
            ],
            order: [['createdAt', 'DESC']]
        });

        res.json(productos);
    } catch (error) {
        console.error('Error al obtener productos elaborados:', error);
        res.status(500).json({ 
            error: 'Error al obtener productos elaborados', 
            detalles: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

exports.getProductosSinPromocion = async (req, res) => {
    try {
        const productosEnPromociones = await ProductoPromocion.findAll({
            attributes: ['productoId'],
            group: ['productoId'],
            raw: true
        });

        const idsProductosEnPromociones = productosEnPromociones.map(pp => pp.productoId);

        const productos = await Producto.findAll({
            where: {
                estado: 'Activo',
                visible: 'Activo',
                id: { 
                    [Op.notIn]: idsProductosEnPromociones.length > 0 ? 
                        idsProductosEnPromociones : 
                        [0]
                }
            },
            include: [
                {
                    model: Categoria,
                    attributes: ['id', 'Categoria']
                },
                {
                    model: ProductoImagen,
                    attributes: ['id', 'imagen', 'createdAt'],
                    limit: 1
                }
            ],
            order: [['nombre', 'ASC']]
        });

        res.json(productos);
    } catch (error) {
        console.error('Error al obtener productos sin promoción:', error);
        res.status(500).json({ 
            error: 'Error al obtener productos sin promoción', 
            detalles: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

exports.getCatalogoProductos = async (req, res) => {
    try {
        const currentDate = new Date();
        const startOfDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
        const endOfDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 23, 59, 59, 999);

        const currentTime = currentDate.toTimeString().split(' ')[0];
        const currentDayName = currentDate.toLocaleString('es-HN', { weekday: 'long' });
        const normalizedDayName = currentDayName.charAt(0).toUpperCase() + currentDayName.slice(1).toLowerCase();
        const dayMapping = {
            'Miércoles': 'Miercoles',
            'Sábado': 'Sabado'
        };
        const currentDayForPromo = dayMapping[normalizedDayName] || normalizedDayName;

        // Cambiamos la consulta para incluir todas las promociones (activas e inactivas)
        const productosRaw = await Producto.findAll({
            where: {
                estado: 'Activo',
                visible: 'Activo',
                tipo: {
                    [Op.ne]: 'Servicio' // Excluir productos de tipo Servicio
                }
            },
            include: [
                {
                    model: Categoria,
                    attributes: ['id', 'Categoria']
                },
                {
                    model: ProductoImagen,
                    attributes: ['id', 'imagen', 'createdAt'],
                },
                {
                    model: Promocion,
                    as: 'promocionesAplicables',
                    through: {
                        model: ProductoPromocion,
                        attributes: ['precioPromocional', 'porcentajeDescuento']
                    },
                    required: false
                    // Eliminamos el where para estado 'Activa' para incluir todas las promociones
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        const productosFinales = [];

        for (const producto of productosRaw) {
            const promociones = producto.promocionesAplicables || [];
            const estadoPromocionProducto = producto.promocion;

            let incluirProducto = false;
            let promocionActiva = false;
            let precioPromocional = null;
            let porcentajeDescuento = null;

            // Incluir productos sin promociones o con promocion inactiva
            if (promociones.length === 0 && estadoPromocionProducto === 'Inactivo') {
                incluirProducto = true;
            }
            
            for (const promo of promociones) {
                const tipo = promo.tipo;
                const estadoPromocion = promo.estado;
                const ppData = promo.ProductoPromocion;

                // Solo evaluar promociones activas o de tipo Descuento inactivas
                if (estadoPromocion === 'Activa' || tipo === 'Descuento') {
                    const fechaInicio = promo.fecha_inicio ? new Date(promo.fecha_inicio) : null;
                    const fechaFin = promo.fecha_fin ? new Date(promo.fecha_fin) : null;

                    const cumpleFechas = (!fechaInicio || fechaInicio <= endOfDay) &&
                                        (!fechaFin || fechaFin >= startOfDay);
                    
                    const diasPromo = promo.dias ? promo.dias.split(',') : [];
                    const cumpleDia = diasPromo.length === 0 || diasPromo.includes(currentDayForPromo);
                    
                    const cumpleHoras = (!promo.hora_inicio || promo.hora_inicio <= currentTime) &&
                                        (!promo.hora_fin || promo.hora_fin >= currentTime);

                    const condicionesTiempo = cumpleFechas && cumpleDia && cumpleHoras;

                    if (tipo === 'Descuento') {
                        incluirProducto = true;

                        // Solo aplicar descuento si la promoción está activa y cumple condiciones de tiempo
                        if (estadoPromocion === 'Activa' && condicionesTiempo && ppData) {
                            promocionActiva = true;
                            if (ppData.precioPromocional !== null) {
                                precioPromocional = parseFloat(ppData.precioPromocional);
                            }
                            if (ppData.porcentajeDescuento !== null) {
                                porcentajeDescuento = parseFloat(ppData.porcentajeDescuento);
                            }
                        }
                        break;
                    }

                    if (['Combo', '2x1', 'Cantidad'].includes(tipo)) {
                        if (estadoPromocion === 'Activa' && condicionesTiempo) {
                            incluirProducto = true;
                            promocionActiva = true;
                            break;
                        }
                    }
                }
            }

            if (incluirProducto) {
                const productoJSON = producto.toJSON();
                delete productoJSON.promocionesAplicables;

                productosFinales.push({
                    ...productoJSON,
                    promociones: promociones.filter(p => p.estado === 'Activa'), // Solo mostramos promociones activas
                    PromocionActiva: promocionActiva,
                    precioPromocional,
                    porcentajeDescuento
                });
            }
        }

        res.json(productosFinales);
    } catch (error) {
        console.error('Error al obtener catálogo de productos:', error);
        res.status(500).json({ error: 'Error al obtener el catálogo de productos', detalles: error.message });
    }
};



exports.createProducto = async (req, res) => {
    if (typeof req.body.comboComponentes === 'string') {
        try {
            req.body.comboComponentes = JSON.parse(req.body.comboComponentes);
        } catch (e) {
            limpiarArchivosSubidos(req.files);
            return res.status(400).json({ error: 'Formato inválido para comboComponentes. Debe ser un string JSON válido.', detalles: e.message });
        }
    }

    const t = await sequelize.transaction();
    try {
        const {
            nombre, codigo, descripcion, precio, costo = 0, existencia = 0,
            puntoReorden = 1, impuesto = 'Exento', CategoriaId, recetaId, tipo = 'General', estado, tiempoPreparacion,
             visible, promocion,
            comboComponentes 
        } = req.body;

        if (CategoriaId) {
            const categoria = await Categoria.findByPk(CategoriaId, { transaction: t });
            if (!categoria) {
                await t.rollback();
                limpiarArchivosSubidos(req.files);
                return res.status(400).json({ error: 'La categoría no existe' });
            }
        }

        const nuevoProducto = await Producto.create({
            nombre, codigo, descripcion, precio, costo, existencia,
            puntoReorden, impuesto, estado, tiempoPreparacion, CategoriaId, recetaId,
            tipo, visible, promocion
        }, { transaction: t });

        if (req.files?.length > 0) {
            const imagenesData = req.files.map(file => ({
                imagen: file.filename,
                productoId: nuevoProducto.id
            }));
            await ProductoImagen.bulkCreate(imagenesData, { transaction: t });
        }

        if (comboComponentes && Array.isArray(comboComponentes) && comboComponentes.length > 0) {
            for (const comboItem of comboComponentes) {
                if (!comboItem.componenteProductoId || !comboItem.cantidad || comboItem.cantidad < 1) {
                    await t.rollback();
                    limpiarArchivosSubidos(req.files);
                    return res.status(400).json({ error: 'Cada componente de combo debe tener un componenteProductoId y una cantidad válida (mayor o igual a 1).' });
                }
                const componenteProducto = await Producto.findByPk(comboItem.componenteProductoId, { transaction: t });
                if (!componenteProducto) {
                    await t.rollback();
                    limpiarArchivosSubidos(req.files);
                    return res.status(404).json({ error: `Producto componente con ID ${comboItem.componenteProductoId} no encontrado.` });
                }

                await Combo.create({
                    productoId: nuevoProducto.id,
                    productoId2: comboItem.componenteProductoId,
                    cantidad: comboItem.cantidad
                }, { transaction: t });
            }
        }

        await t.commit();

        const productoCompleto = await Producto.findByPk(nuevoProducto.id, {
            include: [
                { model: Categoria, attributes: ['id', 'Categoria'] },
                { model: ProductoImagen, attributes: ['id', 'imagen', 'createdAt'] },
                {
                    model: Combo,
                    include: [
                        {
                            model: Producto,
                            as: 'ProductoComponente'
                        }
                    ]
                }
            ]
        });

        return res.status(201).json(productoCompleto);

    } catch (error) {
        if (t && !t.finished) await t.rollback();
        limpiarArchivosSubidos(req.files);
        console.error('Error al crear producto:', error);
        return res.status(500).json({ error: 'Error al crear producto', detalles: error.message });
    }
};

exports.updateProducto = async (req, res) => {
    if (typeof req.body.comboComponentes === 'string') {
        try {
            req.body.comboComponentes = JSON.parse(req.body.comboComponentes);
        } catch (e) {
            limpiarArchivosSubidos(req.files);
            return res.status(400).json({ 
                error: 'Formato inválido para comboComponentes. Debe ser un string JSON válido.', 
                detalles: e.message 
            });
        }
    }

    const t = await sequelize.transaction();
    try {
        const { id } = req.query;
        
        let imagenesAEliminar = [];
        if (req.body.imagenesAEliminar) {
            if (typeof req.body.imagenesAEliminar === 'string') {
                try {
                    imagenesAEliminar = JSON.parse(req.body.imagenesAEliminar);
                } catch (e) {
                    if (req.body.imagenesAEliminar.includes(',')) {
                        imagenesAEliminar = req.body.imagenesAEliminar.split(',').map(Number);
                    } else {
                        imagenesAEliminar = [Number(req.body.imagenesAEliminar)];
                    }
                }
            } else if (Array.isArray(req.body.imagenesAEliminar)) {
                imagenesAEliminar = req.body.imagenesAEliminar;
            }
            
            imagenesAEliminar = imagenesAEliminar
                .map(id => Number(id))
                .filter(id => !isNaN(id) && id > 0);
        }

        let {
            nombre, codigo, descripcion, precio, costo, existencia,
            puntoReorden, impuesto, CategoriaId, recetaId, tipo, estado, tiempoPreparacion,
            visible, promocion,
            comboComponentes
        } = req.body;

        const producto = await Producto.findByPk(id, {
            include: [ProductoImagen, Combo],
            transaction: t,
            lock: t.LOCK.UPDATE
        });

        if (!producto) {
            await t.rollback();
            limpiarArchivosSubidos(req.files);
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        if (imagenesAEliminar.length > 0) {
            try {
                const imagenes = await ProductoImagen.findAll({
                    where: {
                        id: { [Op.in]: imagenesAEliminar },
                        productoId: id
                    },
                    transaction: t
                });

                for (const imagen of imagenes) {
                    const rutaImagen = path.join(__dirname, '../../../public/img/productos/', imagen.imagen);
                    try {
                        if (fs.existsSync(rutaImagen)) {
                            await fs.promises.unlink(rutaImagen);
                        }
                    } catch (error) {
                        throw new Error(`Fallo al eliminar archivo físico: ${error.message}`);
                    }
                }

                await ProductoImagen.destroy({
                    where: {
                        id: { [Op.in]: imagenesAEliminar },
                        productoId: id
                    },
                    transaction: t
                });

            } catch (error) {
                throw new Error(`Fallo al eliminar imágenes: ${error.message}`);
            }
        }

        await producto.update({
            nombre,
            codigo,
            descripcion,
            precio,
            costo,
            existencia,
            puntoReorden,
            impuesto,
            CategoriaId,
            recetaId,
            tipo,
            estado,
            tiempoPreparacion,
            visible,
            promocion
        }, { transaction: t });

        if (req.files?.length > 0) {
            try {
                const imagenesData = req.files.map(file => ({
                    imagen: file.filename,
                    productoId: id
                }));
                await ProductoImagen.bulkCreate(imagenesData, { transaction: t });
            } catch (error) {
                throw new Error(`Fallo al agregar nuevas imágenes: ${error.message}`);
            }
        }

        if (comboComponentes !== undefined) {
            try {
                await Combo.destroy({ where: { productoId: id }, transaction: t });

                if (Array.isArray(comboComponentes) && comboComponentes.length > 0) {
                    for (const comboItem of comboComponentes) {
                        if (!comboItem.componenteProductoId || !comboItem.cantidad || comboItem.cantidad < 1) {
                            throw new Error('Componentes de combo inválidos');
                        }
                        
                        const componenteProducto = await Producto.findByPk(comboItem.componenteProductoId, { transaction: t });
                        if (!componenteProducto) {
                            throw new Error(`Producto componente con ID ${comboItem.componenteProductoId} no encontrado`);
                        }

                        await Combo.create({
                            productoId: producto.id,
                            productoId2: comboItem.componenteProductoId,
                            cantidad: comboItem.cantidad
                        }, { transaction: t });
                    }
                }
            } catch (error) {
                throw new Error(`Fallo al actualizar combos: ${error.message}`);
            }
        }

        await t.commit();

        const productoActualizado = await Producto.findByPk(id, {
            include: [
                { model: Categoria, attributes: ['id', 'Categoria'] },
                { model: ProductoImagen, attributes: ['id', 'imagen', 'createdAt'] },
                {
                    model: Combo,
                    include: [{ model: Producto, as: 'ProductoComponente' }]
                }
            ]
        });

        res.json({
            success: true,
            message: 'Producto actualizado correctamente',
            data: productoActualizado
        });

    } catch (error) {
        if (t && !t.finished) {
            await t.rollback();
        }
        
        limpiarArchivosSubidos(req.files);
        console.error('Error completo al actualizar producto:', error);
        
        res.status(500).json({ 
            success: false,
            error: 'Error al actualizar producto',
            message: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

exports.deleteProducto = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.query;

        const producto = await Producto.findByPk(id, {
            include: [
                { model: ProductoImagen },
                { model: Combo, foreignKey: 'productoId' },
                { model: Combo, as: 'ProductoComponente', foreignKey: 'productoId2' }
            ],
            transaction: t
        });

        if (!producto) {
            await t.rollback();
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        await ProductoPromocion.destroy({
            where: { productoId: id },
            transaction: t
        });

        if (producto.ProductoImagens && producto.ProductoImagens.length > 0) {
            for (const imagen of producto.ProductoImagens) {
                const rutaImagen = path.join(__dirname, '../../../public/img/productos/', imagen.imagen);
                if (fs.existsSync(rutaImagen)) {
                    fs.unlinkSync(rutaImagen);
                }
                await imagen.destroy({ transaction: t });
            }
        }

        if (producto.CombosPrincipales && producto.CombosPrincipales.length > 0) {
            await Combo.destroy({ where: { productoId: id }, transaction: t });
        }

        if (producto.CombosComponente && producto.CombosComponente.length > 0) {
            await Combo.destroy({ where: { productoId2: id }, transaction: t });
        }

        await producto.destroy({ transaction: t });

        await t.commit();
        res.json({ message: 'Producto eliminado correctamente' });

    } catch (error) {
        if (t && !t.finished) {
            await t.rollback();
        }
        console.error('Error al eliminar producto:', error);
        res.status(500).json({ error: 'Error al eliminar el producto', detalles: error.message });
    }
};



function limpiarArchivosSubidos(files) {
    if (files?.length > 0) {
        files.forEach(file => {
            const filePath = path.join(__dirname, '../../../public/img/productos/', file.filename);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        });
    }
}