const Cargo = require('../../models/empleados/empleadoCargo');
const { validationResult } = require('express-validator');
const {Op} = require('sequelize');

exports.getCargo = async (req, res) => {
    try {
        const cargos = await Cargo.findAll();
        res.status(200).json(cargos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.getCargoId = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    try {
        const {id} = req.query;
        const cargos = await Cargo.findAll({
            where: {id:id}
        });
        res.status(200).json(cargos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getCargoId = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    try {
        const {id} = req.query;
        const cargos = await Cargo.findAll({
            where: {id:id}
        });
        res.status(200).json(cargos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getCargoNombre = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    try {
        const nombre = "%"+req.query.nombre+"%";
        const cargos = await Cargo.findAll({
            where: {
                nombre_cargo: {[Op.like]: nombre}
            }
        });
        res.status(200).json(cargos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createCargo = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    try {
        const { nombre_cargo, estado } = req.body;
        const nuevoCargo = await Cargo.create({ nombre_cargo, estado });
        res.status(201).json(nuevoCargo);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateCargo = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errors.array());
    }
    try {
        const { id } = req.query;
        const { nombre_cargo, estado } = req.body;
        const cargo = await Cargo.findByPk(id);
        if (!cargo) {
            return res.status(404).json({ error: 'Cargo no encontrado' });
        }
        cargo.nombre_cargo = nombre_cargo;
        cargo.estado = estado;
        await cargo.save();
        res.status(200).json(cargo);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteCargo = async (req, res) => {
    try {
        const { id } = req.query;
        const cargo = await Cargo.findByPk(id);

        if (!cargo) {
            return res.status(404).json({ error: 'Cargo no encontrado' });
        }
        await cargo.destroy();
        res.status(200).json({ message: 'Cargo eliminado correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
