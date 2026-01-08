const { validationResult } = require('express-validator');
const argon2 = require('argon2');
const Empleado = require('../../models/empleados/empleado');
const EmpleadoTelefono = require('../../models/empleados/empleadoTelefono');
const EmpleadoDireccion = require('../../models/empleados/empleadoDireccion');
const EmpleadoCargo = require('../../models/empleados/empleadoCargo');
const Usuario = require('../../models/usuarios/usuario');
const { sequelize } = require('../../config/database');
const { Op } = require('sequelize');
// Obtener todos los Empleados
exports.getEmpleados = async (req, res) => {
    try {
        const empleados = await Empleado.findAll({
            include: [
                {
                    model: EmpleadoTelefono,
                    atributes: ['telefono']
                },
                {
                    model: EmpleadoDireccion,
                    atributes: ['direccion']
                },
                {
                    model: EmpleadoCargo,
                    atributes: ['cargoId']
                },
            ],
        });
        res.json(empleados);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los Empleados' });
    }
};
// Buscar por id
exports.getEmpleadoId = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    try {
        const { id } = req.query;
        const empleados = await Empleado.findAll({
            include: [
                {
                    model: EmpleadoTelefono,
                    atributes: ['telefono']
                },
                {
                    model: EmpleadoDireccion,
                    atributes: ['direccion']
                },
                {
                    model: EmpleadoCargo,
                    atributes: ['cargoId']
                },
            ],
            where:{
                id: id
            }
        });
        res.json(empleados);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los Empleados' });
    }
};

// Buscar por id
exports.getEmpleadoId = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    try {
        const { id } = req.query;
        const empleados = await Empleado.findAll({
            include: [
                {
                    model: EmpleadoTelefono,
                    atributes: ['telefono']
                },
                {
                    model: EmpleadoDireccion,
                    atributes: ['direccion']
                },
                {
                    model: EmpleadoCargo,
                    atributes: ['cargoId']
                },
            ],
            where:{
                id: id
            }
        });
        res.json(empleados);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los Empleados' });
    }
};

// Buscar por nombre o apellido
exports.getEmpleadoFiltro = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    try {
        const filtro = "%" + req.query.filtro + "%";
        const empleados = await Empleado.findAll({
            include: [
                {
                    model: EmpleadoTelefono,
                    atributes: ['telefono']
                },
                {
                    model: EmpleadoDireccion,
                    atributes: ['direccion']
                },
                {
                    model: EmpleadoCargo,
                    atributes: ['cargoId']
                },
            ],
            where:{
                [Op.or]: [
                    {primerNombre: { [Op.like]: filtro }},
                    {segundoNombre: { [Op.like]: filtro }},
                    {primerApellido: { [Op.like]: filtro }},
                    {segundoApellido: { [Op.like]: filtro }},
                ]
                
            }
        });
        res.json(empleados);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los Empleados' });
    }
};

// Crear un nuevo Empleado
exports.createEmpleado = async (req, res) => {
    // Validar entrada de datos
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    const t = await sequelize.transaction();
    try {
        const { nombre, correo, tipoUsuario, contrasena, telefonos, direcciones, cargoId } = req.body;

        const hash = await argon2.hash(contrasena, {
            type: argon2.argon2id,
            memoryCost: 2 ** 16, // 64MB
            timeCost: 4,
            parallelism: 2,
        });
        // Crear el usuario del Empleado
        const usuario = await Usuario.create(
            { nombre, correo, tipoUsuario, contrasena: hash },
            { transaction: t });

        // Crear el Empleado
        const empleado = await Empleado.create({ ...req.body, usuarioId: usuario.id, cargoId: cargoId }, { transaction: t });

        // Crear teléfonos asociados
        if (telefonos && Array.isArray(telefonos)) {
            const telefonosData = telefonos.map((tel) => ({
                telefono: tel.telefono,
                empleadoId: empleado.id,
            }));
            await EmpleadoTelefono.bulkCreate(telefonosData, { transaction: t });
        }

        // Crear direcciones asociadas
        if (direcciones && Array.isArray(direcciones)) {
            const direccionesData = direcciones.map((dir) => ({
                direccion: dir.direccion,
                empleadoId: empleado.id,
                longitud: dir.longitud || null,
                latitud: dir.latitud || null
            }));
            await EmpleadoDireccion.bulkCreate(direccionesData, { transaction: t });
        }
        await t.commit();
        res.status(201).json(empleado);
    } catch (error) {
        console.error(error);
        await t.rollback();
        res.status(500).json({ error: 'Error al crear el Empleado' });
    }
};

// Actualizar un Empleado
exports.updateEmpleado = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }

    const t = await sequelize.transaction();
    try {
        const { id } = req.query;
        const { correo, telefonos, direcciones } = req.body;
        const empleado = await Empleado.findByPk(id, {
            include: { model: Usuario }
        });
        if (!empleado) {
            return res.status(404).json({ error: 'Empleado no encontrado' });
        }
        const buscarUsuario = await Usuario.findOne({
            where: {
                id: { [Op.not]: empleado.Usuario.id },
                correo: correo
            }
        });
        if (buscarUsuario) {
            return res.status(404).json({ error: 'Este correo ya ha sido asignado' });
        }
        if (empleado.Usuario.correo !== correo) {
            await Usuario.update(
                { correo },
                { where: { id: empleado.Usuario.id }, transaction: t }
            );
        }
        // Actualizar datos del empleado
        await empleado.update({ ...req.body }, { transaction: t });
        // Actualizar teléfonos
        if (telefonos && Array.isArray(telefonos)) {
            const telefonosData = telefonos.map((tel) => ({
                telefono: tel.telefono,
                empleadoId: id
            }));
            await EmpleadoTelefono.destroy({ where: { empleadoId: id }, transaction: t });
            await EmpleadoTelefono.bulkCreate(telefonosData, { transaction: t });
        }
        // Actualizar direcciones
        if (direcciones && Array.isArray(direcciones)) {
            const direccionesData = direcciones.map((dir) => ({
                direccion: dir.direccion,
                empleadoId: id,
                longitud: dir.longitud || null,
                latitud: dir.latitud || null
            }));
            await EmpleadoDireccion.destroy({ where: { empleadoId: id }, transaction: t });
            await EmpleadoDireccion.bulkCreate(direccionesData, { transaction: t });
        }
        await t.commit();
        res.json({ message: 'Empleado actualizado correctamente' });
    } catch (error) {
        console.error(error);
        await t.rollback();
        res.status(500).json({ error: 'Error al actualizar el Empleado' });
    }
};

// Eliminar un Empleado
exports.deleteEmpleado = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.query;
        const empleado = await Empleado.findByPk(id);
        if (!empleado) {
            return res.status(404).json({ error: 'Empleado no encontrado' });
        }
        const usuarioId = empleado.usuarioId;
        await EmpleadoTelefono.destroy({ where: { empleadoId: id }, transaction: t });
        await EmpleadoDireccion.destroy({ where: { empleadoId: id }, transaction: t });
        await empleado.destroy({ transaction: t });
        await Usuario.destroy({ where: { id: usuarioId }, transaction: t });
        await t.commit();
        res.json({ message: 'Empleado eliminado correctamente' });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: 'Error al eliminar el Empleado' });
    }
};