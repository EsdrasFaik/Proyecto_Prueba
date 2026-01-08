const multer = require('multer');
const fs = require('fs');
const path = require('path');
const Cliente = require('../../models/clientes/cliente');
const Empleado = require('../../models/empleados/empleado');
const Mesero = require('../../models/meseros/mesero');
const { validationResult } = require('express-validator');
const { 
    uploadCliente, 
    uploadEmpleado, 
    uploadMesero, 
} = require('../../middlewares/upload');

exports.validarImagenCliente = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json(errors.array());

    // Usamos el nuevo middleware 'uploadCliente'
    uploadCliente(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            return res.status(400).json({ msj: "Error de Multer al cargar imagen", error: err.message });
        } else if (err) {
            return res.status(400).json({ msj: "Error al cargar la imagen", error: err.message });
        }
        next();
    });
}

exports.actualizarImagenCliente = async (req, res) => {
    // Validaciones previas...
    if (!req.file) return res.status(400).json({ msj: "No se envió la imagen" });
    
    const { id } = req.query;
    
    try {
        const buscarCliente = await Cliente.findOne({ where: { id: id } });
        if (!buscarCliente) return res.json({ mjs: "El id del cliente no existe" });

        const nombreImagen = req.file.filename;
        
        // Lógica de borrado antigua adaptada
        // Ajusta esta ruta '../../public...' según donde esté tu carpeta public realmente
        const rutaCarpeta = path.join(__dirname, '../../public/img/clientes/'); 
        
        if (buscarCliente.imagen) {
            const rutaAnterior = path.join(rutaCarpeta, buscarCliente.imagen);
            if (fs.existsSync(rutaAnterior)) {
                fs.unlinkSync(rutaAnterior);
                console.log("Imagen anterior eliminada");
            }
        }

        buscarCliente.imagen = nombreImagen;
        await buscarCliente.save();
        
        res.status(200).json({ id: buscarCliente.id, imagen: buscarCliente.imagen });

    } catch (error) {
        console.error(error);
        res.status(500).json({ msj: "Error en el servidor", error });
    }
}

// --- EMPLEADOS ---
exports.validarImagenEmpleado = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json(errors.array());

    uploadEmpleado(req, res, (err) => {
        if (err) return res.status(400).json({ msj: "Error al cargar imagen", error: err.message });
        next();
    });
}

exports.actualizarImagenEmpleado = async (req, res) => {
    if (!req.file) return res.status(400).json({ msj: "No se envió la imagen" });
    const { id } = req.query;

    try {
        const buscarEmpleado = await Empleado.findOne({ where: { id } });
        if (!buscarEmpleado) return res.json({ mjs: "Empleado no encontrado" });

        const nombreImagen = req.file.filename;
        const rutaCarpeta = path.join(__dirname, '../../public/img/empleados/');

        if (buscarEmpleado.imagen) {
            const rutaAnterior = path.join(rutaCarpeta, buscarEmpleado.imagen);
            if (fs.existsSync(rutaAnterior)) fs.unlinkSync(rutaAnterior);
        }

        buscarEmpleado.imagen = nombreImagen;
        await buscarEmpleado.save();

        res.status(200).json({ id: buscarEmpleado.id, imagen: buscarEmpleado.imagen });
    } catch (error) {
        res.status(500).json(error);
    }
}

// --- MESEROS ---
exports.validarImagenMesero = (req, res, next) => {
    uploadMesero(req, res, (err) => {
        if (err) return res.status(400).json({ msj: "Error subiendo imagen mesero", error: err.message });
        next();
    });
}

exports.actualizarImagenMesero = async (req, res) => {
    if (!req.file) return res.status(400).json({ msj: "No se envió imagen" });
    const { id } = req.query;

    try {
        const buscarMesero = await Mesero.findOne({ where: { id } });
        if (!buscarMesero) return res.status(404).json({ msj: "Mesero no encontrado" });

        const nombreImagen = req.file.filename;
        const imgDir = path.join(__dirname, '../../public/img/meseros/');

        if (buscarMesero.imagen && buscarMesero.imagen !== 'meseros.jpeg') {
            const pathAnt = path.join(imgDir, buscarMesero.imagen);
            if (fs.existsSync(pathAnt)) fs.unlinkSync(pathAnt);
        }

        buscarMesero.imagen = nombreImagen;
        await buscarMesero.save();

        res.status(200).json({ id: buscarMesero.id, imagen: buscarMesero.imagen });
    } catch (error) {
        res.status(500).json({ msj: "Error interno", error: error.message });
    }
}