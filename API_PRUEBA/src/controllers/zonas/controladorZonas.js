const { validationResult } = require('express-validator');
const { Op } = require('sequelize');
const Zona = require('../../models/zonas/zona');
const Mesas = require('../../models/zonas/mesaZona');
const { sequelize } = require('../../config/database');
const fs = require('fs');
const path = require('path');

const RUTA_IMAGENES_ZONAS = path.join(__dirname, '../../../public/img/zonas');

const limpiarArchivo = (file) => {
    if (!file) return;
    const rutas = [
        path.join(RUTA_IMAGENES_ZONAS, file.filename),
        file.path
    ];
    rutas.forEach(ruta => fs.existsSync(ruta) && fs.unlinkSync(ruta));
};

exports.validarImagenZona = (req, res, next) => {
    uploadImagenZona(req, res, (err) => {
        if (err) {
            limpiarArchivo(req.file);
            return res.status(400).json({
                error: 'Error al cargar la imagen',
                detalles: err.message || err
            });
        }
        next();
    });
};

exports.createZona = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        limpiarArchivo(req.file);
        return res.status(400).json({ errors: errors.array() });
    }

    const t = await sequelize.transaction();
    try {
        const { nombre, descripcion, estado = 'Activo', capacidad_maxima = 0, orden_visualizacion = 0 } = req.body;

        const nombreImagen = req.file ? req.file.filename : null;

        const zona = await Zona.create({
            nombre,
            descripcion,
            imagen: nombreImagen,
            estado,
            capacidad_maxima,
            orden_visualizacion
        }, { transaction: t });

        await t.commit();
        res.status(201).json(zona);
    } catch (error) {
        await t.rollback();
        limpiarArchivo(req.file);
        console.error('Error al crear zona:', error);
        res.status(500).json({ error: 'Error al crear la zona', detalles: error.message });
    }
};



exports.getZonas = async (req, res) => {
    try {
        const zonas = await Zona.findAll({ 
            include: [
                {
                    model: Mesas
                }
            ]
        });
        res.json(zonas);
    } catch (error) {
        console.error('Error al obtener zonas:', error);
        res.status(500).json({ error: 'Error al obtener las zonas', detalles: error.message });
    }
};

exports.getZonasHabilitadas = async (req, res) => {
    try {
        const zonas = await Zona.findAll({
            where: {
                estado: 'habilitada' 
            },
            include: [
                {
                    model: Mesas
                }
            ]
        });
        res.json(zonas);
    } catch (error) {
        console.error('Error al obtener zonas:', error);
        res.status(500).json({ error: 'Error al obtener las zonas', detalles: error.message });
    }
};

exports.getZonaById = async (req, res) => {
    try {
        // La validación del ID ya se hizo en la ruta
        const zona = await Zona.findByPk(req.query.id);
        res.json(zona);
    } catch (error) {
        console.error('Error al obtener zona:', error);
        res.status(500).json({ error: 'Error al obtener la zona', detalles: error.message });
    }
};

exports.updateZona = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        limpiarArchivo(req.file);
        return res.status(400).json({ errors: errors.array() });
    }

    const t = await sequelize.transaction();
    try {
        const { nombre, descripcion, estado, capacidad_maxima, orden_visualizacion } = req.body;
        const zona = await Zona.findByPk(req.query.id, { transaction: t });
        
        let nombreImagen = zona.imagen;
        if (req.file) {
            const nuevaRuta = path.join(RUTA_IMAGENES_ZONAS, req.file.filename);
            fs.renameSync(req.file.path, nuevaRuta);

            if (zona.imagen) {
                const rutaAnterior = path.join(RUTA_IMAGENES_ZONAS, zona.imagen);
                if (fs.existsSync(rutaAnterior)) fs.unlinkSync(rutaAnterior);
            }
            nombreImagen = req.file.filename;
        }

        await zona.update({
            nombre: nombre || zona.nombre,
            descripcion: descripcion ?? zona.descripcion,
            imagen: nombreImagen,
            estado: estado || zona.estado,
            capacidad_maxima: capacidad_maxima ?? zona.capacidad_maxima,
            orden_visualizacion: orden_visualizacion ?? zona.orden_visualizacion
        }, { transaction: t });

        await t.commit();
        res.json(zona);
    } catch (error) {
        await t.rollback();
        limpiarArchivo(req.file);
        console.error('Error al actualizar zona:', error);
        res.status(500).json({ error: 'Error al actualizar la zona', detalles: error.message });
    }
};



exports.deleteZona = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const zona = await Zona.findByPk(req.query.id, { transaction: t });

        if (zona.imagen) {
            const ruta = path.join(RUTA_IMAGENES_ZONAS, zona.imagen);
            if (fs.existsSync(ruta)) fs.unlinkSync(ruta);
        }

        await zona.destroy({ transaction: t });
        await t.commit();

        res.json({ message: 'Zona eliminada correctamente' });
    } catch (error) {
        await t.rollback();
        console.error('Error al eliminar zona:', error);
        res.status(500).json({ error: 'Error al eliminar la zona', detalles: error.message });
    }
};

