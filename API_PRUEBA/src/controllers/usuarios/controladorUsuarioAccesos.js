const UsuarioAcceso = require('../../models/usuarios/usuarioAcceso');
const Usuario = require('../../models/usuarios/usuario');
const { validationResult } = require('express-validator');
const { Op } = require('sequelize');
const { sequelize } = require('../../config/database');
const Empleado = require('../../models/empleados/empleado');

exports.getUsuarioAccesos = async (req, res) => {
    try {
        const accesos = await UsuarioAcceso.findAll({
            include: [
                {
                    model: Usuario,
                    attributes: ['id', 'nombre', 'correo'],
                    where: {
                        tipoUsuario: 'Empleado'
                    },
                    include: [
                        {
                            model: Empleado,
                            attributes: ['id', 'nombreCompleto', 'primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido'] 
                        }
                    ]
                }
            ],
            attributes: ['id', 'ruta', 'permisos', 'estado', 'usuarioId'],
        });
        res.status(200).json(accesos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createUsuarioAccesos = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    const { usuarioId, accesos } = req.body;
    if (!usuarioId || !Array.isArray(accesos) || accesos.length === 0) {
        return res.status(400).json({ error: "UsuarioId y accesos son obligatorios." });
    }
    const usuario = await Usuario.findByPk(usuarioId);
    if (!usuario) {
        return res.status(400).json({ error: "El usuario no existe." });
    }
    try {
        const rutasExistentes = await UsuarioAcceso.findAll({
            where: { usuarioId },
            attributes: ["ruta"]
        });
        const rutasRegistradas = rutasExistentes.map(r => r.ruta);
        const nuevosAccesos = accesos
            .filter(({ ruta }) => !rutasRegistradas.includes(ruta))
            .map(({ ruta, permisos, estado }) => ({
                usuarioId,
                ruta,
                permisos: Array.isArray(permisos) ? permisos.join(",") : permisos || "",
                estado,
            }));
        if (nuevosAccesos.length === 0) {
            return res.status(200).json({ message: "No hay accesos nuevos para registrar." });
        }
        await UsuarioAcceso.bulkCreate(nuevosAccesos);
        res.status(201).json({ message: "Accesos guardados correctamente", registrados: nuevosAccesos.length });
    } catch (error) {
        console.error("Error al insertar accesos:", error);
        res.status(500).json({ error: "Error interno del servidor." });
    }
};

exports.updateUsuarioAccesos = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    const { usuarioId, accesos } = req.body;
    if (!usuarioId || !Array.isArray(accesos) || accesos.length === 0) {
        return res.status(400).json({ error: "UsuarioId y accesos son obligatorios." });
    }
    try {
        const usuario = await Usuario.findByPk(usuarioId);
        if (!usuario) {
            return res.status(404).json({ error: "El usuario no existe." });
        }
        await UsuarioAcceso.destroy({
            where: { usuarioId }
        });
        const accesosData = accesos.map(({ ruta, permisos, estado }) => ({
            usuarioId,
            ruta,
            permisos: Array.isArray(permisos) ? permisos.join(",") : permisos || "",
            estado,
        }));
        await UsuarioAcceso.bulkCreate(accesosData);
        res.status(200).json({ message: "Accesos actualizados correctamente.", registrados: accesosData.length });
    } catch (error) {
        console.error("Error al actualizar accesos:", error);
        res.status(500).json({ error: "Error interno del servidor." });
    }
};


exports.deleteUsuarioAcceso = async (req, res) => {
    try {
        const { id } = req.query; 
        const { ruta } = req.body;
        if (!id || !ruta) {
            return res.status(400).json({ error: "El usuarioId y la ruta son obligatorios." });
        }
        const usuarioAcceso = await UsuarioAcceso.findOne({ where: { usuarioId: id, ruta } });
        if (!usuarioAcceso) {
            return res.status(404).json({ error: 'Acceso no encontrado' });
        }
        await usuarioAcceso.destroy();
        res.status(200).json({ message: 'Acceso eliminado correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

