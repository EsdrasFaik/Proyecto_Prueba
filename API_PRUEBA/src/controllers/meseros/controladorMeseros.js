const { validationResult } = require('express-validator');
const argon2 = require('argon2');
const Mesero = require('../../models/meseros/mesero');
const MeseroTelefono = require('../../models/meseros/meseroTelefono');
const MeseroDireccion = require('../../models/meseros/meseroDireccion');
const Usuario = require('../../models/usuarios/usuario');
const { sequelize } = require('../../config/database');
const { Op } = require('sequelize');

// Obtener todos los Meseros
exports.getMeseros = async (req, res) => {
    try {
        const meseros = await Mesero.findAll({
            include: [
                {
                    model: MeseroTelefono,
                    atributes: ['telefono']
                },
                {
                    model: MeseroDireccion,
                    atributes: ['direccion']
                }
            ],
        });
        res.json(meseros);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los Meseros' });
    }
};

// Buscar por id
exports.getMeseroId = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    try {
        const { id } = req.query;
        const meseros = await Mesero.findAll({
            include: [
                {
                    model: MeseroTelefono,
                    atributes: ['telefono']
                },
                {
                    model: MeseroDireccion,
                    atributes: ['direccion']
                }
            ],
            where: {
                id: id
            }
        });
        res.json(meseros);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los Meseros' });
    }
};

// Buscar por nombre o apellido
exports.getMeseroFiltro = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    try {
        const filtro = "%" + req.query.filtro + "%";
        const meseros = await Mesero.findAll({
            include: [
                {
                    model: MeseroTelefono,
                    atributes: ['telefono']
                },
                {
                    model: MeseroDireccion,
                    atributes: ['direccion']
                }
            ],
            where: {
                [Op.or]: [
                    { primerNombre: { [Op.like]: filtro } },
                    { segundoNombre: { [Op.like]: filtro } },
                    { primerApellido: { [Op.like]: filtro } },
                    { segundoApellido: { [Op.like]: filtro } },
                ]
            }
        });
        res.json(meseros);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los Meseros' });
    }
};

// Crear un nuevo Mesero
exports.createMesero = async (req, res) => {
    // Validar entrada de datos
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    const t = await sequelize.transaction();
    try {
        const { nombre, correo, tipoUsuario, contrasena, telefonos, direcciones } = req.body;

        const hash = await argon2.hash(contrasena, {
            type: argon2.argon2id,
            memoryCost: 2 ** 16, // 64MB
            timeCost: 4,
            parallelism: 2,
        });
        // Crear el usuario del Mesero
        const usuario = await Usuario.create(
            { nombre, correo, tipoUsuario, contrasena: hash },
            { transaction: t });

        // Crear el Mesero
        const mesero = await Mesero.create({ ...req.body, usuarioId: usuario.id }, { transaction: t });

        // Crear teléfonos asociados
        if (telefonos && Array.isArray(telefonos)) {
            const telefonosData = telefonos.map((tel) => ({
                telefono: tel.telefono,
                meseroId: mesero.id,
            }));
            await MeseroTelefono.bulkCreate(telefonosData, { transaction: t });
        }

        // Crear direcciones asociadas
        if (direcciones && Array.isArray(direcciones)) {
            const direccionesData = direcciones.map((dir) => ({
                direccion: dir.direccion,
                meseroId: mesero.id,
                longitud: dir.longitud || null,
                latitud: dir.latitud || null
            }));
            await MeseroDireccion.bulkCreate(direccionesData, { transaction: t });
        }
        await t.commit();
        res.status(201).json(mesero);
    } catch (error) {
        console.error(error);
        await t.rollback();
        res.status(500).json({ error: 'Error al crear el Mesero' });
    }
};

// Actualizar un Mesero
exports.updateMesero = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }

    const t = await sequelize.transaction();
    try {
        const { id } = req.query;
        const { correo, telefonos, direcciones } = req.body;
        const mesero = await Mesero.findByPk(id, {
            include: { model: Usuario }
        });
        if (!mesero) {
            return res.status(404).json({ error: 'Mesero no encontrado' });
        }
        const buscarUsuario = await Usuario.findOne({
            where: {
                id: { [Op.not]: mesero.Usuario.id },
                correo: correo
            }
        });
        if (buscarUsuario) {
            return res.status(404).json({ error: 'Este correo ya ha sido asignado' });
        }
        if (mesero.Usuario.correo !== correo) {
            await Usuario.update(
                { correo },
                { where: { id: mesero.Usuario.id }, transaction: t }
            );
        }
        // Actualizar datos del mesero
        await mesero.update({ ...req.body }, { transaction: t });
        // Actualizar teléfonos
        if (telefonos && Array.isArray(telefonos)) {
            const telefonosData = telefonos.map((tel) => ({
                telefono: tel.telefono,
                meseroId: id
            }));
            await MeseroTelefono.destroy({ where: { meseroId: id }, transaction: t });
            await MeseroTelefono.bulkCreate(telefonosData, { transaction: t });
        }
        // Actualizar direcciones
        if (direcciones && Array.isArray(direcciones)) {
            const direccionesData = direcciones.map((dir) => ({
                direccion: dir.direccion,
                meseroId: id,
                longitud: dir.longitud || null,
                latitud: dir.latitud || null
            }));
            await MeseroDireccion.destroy({ where: { meseroId: id }, transaction: t });
            await MeseroDireccion.bulkCreate(direccionesData, { transaction: t });
        }
        await t.commit();
        res.json({ message: 'Mesero actualizado correctamente' });
    } catch (error) {
        console.error(error);
        await t.rollback();
        res.status(500).json({ error: 'Error al actualizar el Mesero' });
    }
};

// Eliminar un Mesero
exports.deleteMesero = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.query;
        const mesero = await Mesero.findByPk(id);
        if (!mesero) {
            return res.status(404).json({ error: 'Mesero no encontrado' });
        }
        const usuarioId = mesero.usuarioId;
        await MeseroTelefono.destroy({ where: { meseroId: id }, transaction: t });
        await MeseroDireccion.destroy({ where: { meseroId: id }, transaction: t });
        await mesero.destroy({ transaction: t });
        await Usuario.destroy({ where: { id: usuarioId }, transaction: t });
        await t.commit();
        res.json({ message: 'Mesero eliminado correctamente' });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: 'Error al eliminar el Mesero' });
    }
};