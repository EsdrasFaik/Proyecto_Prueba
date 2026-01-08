const express = require('express');
const { body, query } = require('express-validator');
const router = express.Router();
const cargosController = require('../../controllers//empleados/controladorEmpleadoCargos');
const Cargo = require('../../models/empleados/empleadoCargo');

const cargoValidationRules = [
    body('nombre_cargo').notEmpty().withMessage('El nombre del cargo es obligatorio')
        .isString().withMessage('El nombre del cargo debe ser una cadena de texto')
        .isLength({ max: 50 }).withMessage('El nombre del cargo no puede tener más de 50 caracteres'),
    body('estado').optional()
        .isIn(['Activo', 'Inactivo']).withMessage('El estado debe ser "Activo" o "Inactivo"'),
];

const cargoIdValidation = [
    query('id').isInt().withMessage('El ID debe ser un número entero')
        .custom(async (value) => {
            if (value) {
                const buscarCargo = await Cargo.findByPk(value);
                if (!buscarCargo) {
                    throw new Error('Cargo no encontrado');
                }
            }
        }),
];
/**
 * @swagger
 * tags:
 *   name: Cargos
 *   description: Operaciones relacionadas con los cargos de empleados
 */

/**
 * @swagger
 * /cargos/listar:
 *   get:
 *     summary: Obtiene la lista de cargos
 *     tags: [Cargos]
 *     responses:
 *       200:
 *         description: Lista de cargos obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del cargo
 *                   nombre_cargo:
 *                     type: string
 *                     description: Nombre del cargo
 *                   estado:
 *                     type: string
 *                     description: Estado del cargo ("Activo" o "Inactivo")
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha de creación del cargo
 *                   updatedAt:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha de última actualización del cargo
 */

router.get('/listar', cargosController.getCargo);
/**
 * @swagger
 * /cargos/buscarid:
 *   get:
 *     summary: Obtiene la lista de cargos por id
 *     tags: [Cargos]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del cargo
 *     responses:
 *       200:
 *         description: Lista de cargos obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del cargo
 *                   nombre_cargo:
 *                     type: string
 *                     description: Nombre del cargo
 *                   estado:
 *                     type: string
 *                     description: Estado del cargo ("Activo" o "Inactivo")
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha de creación del cargo
 *                   updatedAt:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha de última actualización del cargo
 */

router.get('/buscarid', cargosController.getCargoId);

/**
 * @swagger
 * /cargos/buscarnombre:
 *   get:
 *     summary: Obtiene la lista de cargos por nombre
 *     tags: [Cargos]
 *     parameters:
 *       - in: query
 *         name: nombre_cargo
 *         schema:
 *           type: string
 *         required: true
 *         description: Nombre del cargo
 *     responses:
 *       200:
 *         description: Lista de cargos obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del cargo
 *                   nombre_cargo:
 *                     type: string
 *                     description: Nombre del cargo
 *                   estado:
 *                     type: string
 *                     description: Estado del cargo ("Activo" o "Inactivo")
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha de creación del cargo
 *                   updatedAt:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha de última actualización del cargo
 */

router.get('/buscarnombre', cargosController.getCargoNombre);
/**
 * @swagger
 * /cargos/buscarid:
 *   get:
 *     summary: Obtiene la lista de cargos por id
 *     tags: [Cargos]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del cargo
 *     responses:
 *       200:
 *         description: Lista de cargos obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del cargo
 *                   nombre_cargo:
 *                     type: string
 *                     description: Nombre del cargo
 *                   estado:
 *                     type: string
 *                     description: Estado del cargo ("Activo" o "Inactivo")
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha de creación del cargo
 *                   updatedAt:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha de última actualización del cargo
 */

router.get('/buscarid', cargosController.getCargoId);

/**
 * @swagger
 * /cargos/buscarnombre:
 *   get:
 *     summary: Obtiene la lista de cargos por nombre
 *     tags: [Cargos]
 *     parameters:
 *       - in: query
 *         name: nombre
 *         schema:
 *           type: string
 *         required: true
 *         description: Busqueda del cargo por nombre
 *     responses:
 *       200:
 *         description: Lista de cargos obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del cargo
 *                   nombre_cargo:
 *                     type: string
 *                     description: Nombre del cargo
 *                   estado:
 *                     type: string
 *                     description: Estado del cargo ("Activo" o "Inactivo")
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha de creación del cargo
 *                   updatedAt:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha de última actualización del cargo
 */

router.get('/buscarnombre', cargosController.getCargoNombre);

/**
 * @swagger
 * /cargos/guardar:
 *   post:
 *     summary: Crea un nuevo cargo
 *     tags: [Cargos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre_cargo:
 *                 type: string
 *                 description: Nombre del cargo
 *               estado:
 *                 type: string
 *                 description: Estado del cargo ("Activo" o "Inactivo")
 *     responses:
 *       201:
 *         description: Cargo creado con éxito
 *       400:
 *         description: Error en la validación de los datos
 */

router.post('/guardar', cargoValidationRules, cargosController.createCargo);

/**
 * @swagger
 * /cargos/editar:
 *   put:
 *     summary: Actualiza un cargo existente
 *     tags: [Cargos]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del cargo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre_cargo:
 *                 type: string
 *                 description: Nombre del cargo
 *               estado:
 *                 type: string
 *                 description: Estado del cargo ("Activo" o "Inactivo")
 *     responses:
 *       200:
 *         description: Cargo actualizado con éxito
 *       400:
 *         description: Error en la validación de los datos
 */

router.put('/editar', [...cargoIdValidation, ...cargoValidationRules], cargosController.updateCargo);

/**
 * @swagger
 * /cargos/eliminar:
 *   delete:
 *     summary: Elimina un cargo por su ID
 *     tags: [Cargos]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del cargo
 *     responses:
 *       200:
 *         description: Cargo eliminado con éxito
 *       400:
 *         description: Error en la validación del ID
 */
router.delete('/eliminar', cargoIdValidation, cargosController.deleteCargo);

module.exports = router;

