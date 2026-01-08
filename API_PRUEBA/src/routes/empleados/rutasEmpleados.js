const express = require('express');
const { body, query } = require('express-validator');
const router = express.Router();
const empleadosController = require('../../controllers/empleados/controladorEmpleados');
const Empleado = require('../../models/empleados/empleado');
const Usuario = require('../../models/usuarios/usuario');
const Cargo = require('../../models/empleados/empleadoCargo');
// Reglas de validación
const empleadoValidationRules = [
    body('primerNombre').notEmpty().withMessage('El primer nombre es obligatorio')
        .isLength({ min: 3, max: 50 }).withMessage('La cantidad de caracteres permitida es de 3 - 50'),
    body('segundoNombre').optional().notEmpty().withMessage('El segundo nombre es obligatorio')
        .isLength({ min: 3, max: 50 }).withMessage('La cantidad de caracteres permitida es de 3 - 50'),
    body('primerApellido').notEmpty().withMessage('El primer apellido es obligatorio')
        .isLength({ min: 3, max: 50 }).withMessage('La cantidad de caracteres permitida es de 3 - 50'),
    body('segundoApellido').optional().notEmpty().withMessage('El segundo apellido es obligatorio')
        .isLength({ min: 3, max: 50 }).withMessage('La cantidad de caracteres permitida es de 3 - 50'),
    body('rtn').optional().isString().withMessage('El RTN debe ser una cadena de texto'),
    body('identidad')
        .optional()
        .isString().withMessage('El Identidad debe ser una cadena de texto'),
    body('genero')
        .optional()
        .isIn(['Masculino', 'Femenino']).withMessage('El genero debe ser "Masculino" o "Femenino"'),
    body('telefonos').optional().isArray().withMessage('Los teléfonos deben ser un arreglo'),
    body('telefonos.*.telefono').isString().withMessage('Cada teléfono debe ser una cadena de texto'),
    body('direcciones').optional().isArray().withMessage('Las direcciones deben ser un arreglo'),
    body('direcciones.*.direccion').isString().withMessage('Cada dirección debe ser una cadena de texto'),
    body('direcciones.*.latitud').optional().isFloat().withMessage('La latitud debe ser un número flotante'),
    body('direcciones.*.longitud').optional().isFloat().withMessage('La longitud debe ser un número flotante'),
    body('cargoId').isInt({ min: 1 }).withMessage('El cargoId debe ser un número entero positivo')
        .custom(async (value) => {
            if (value) {
                const buscarCargo = await Cargo.findOne({ where: { id: value } });
                if (!buscarCargo) {
                    throw new Error('El cargoId no existe');
                }
            }
        }),
];

const empleadoIdValidation = [
    query('id').isInt().withMessage('El ID debe ser un número entero')
        .custom(async (value) => {
            if (value) {
                const buscarEmpleado = await Empleado.findByPk(value);
                if (!buscarEmpleado) {
                    throw new Error('Empleado no encontrado');
                }
            }
        }),
];

const usuarioValidationRules = [
    body('nombre').notEmpty().withMessage('El nombre de usuario es obligatorio')
        .isLength({ min: 3, max: 50 }).withMessage('La cantidad de caracteres permitida en el nombre de usuario es de 3 - 50')
        .custom(async (value) => {
            if (value) {
                const buscarUsuario = await Usuario.findOne({ where: { nombre: value } });
                if (buscarUsuario) {
                    throw new Error('El nombre de usuario ya está en uso');
                }
            }
        }),
    body('tipoUsuario').isIn(['Empleado']).withMessage('El tipo de usuario solo permite Empleado'),
    body('correo').isEmail().withMessage('Debe proporcionar un correo electrónico válido')
        .custom(async (value) => {
            if (value) {
                const buscarUsuario = await Usuario.findOne({ where: { correo: value } });
                if (buscarUsuario) {
                    throw new Error('El correo electrónico ya está en uso');
                }
            }
        }),
    body('contrasena').isLength({ min: 6, max: 12 }).withMessage('La cantidad de caracteres permitida en el nombre de usuario es de 6 - 12'),
];

/**
 * @swagger
 * tags:
 *   name: Empleados
 *   description: Operaciones relacionadas con los Empleados
 */

/**
 * @swagger
 * /empleados/listar:
 *   get:
 *     summary: Obtiene la lista de Empleados
 *     tags: [Empleados]
 *     responses:
 *       200:
 *         description: Lista de Empleados obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del Empleado
 *                   primerNombre:
 *                     type: string
 *                     description: Primer nombre del empleado
 *                   segundoNombre:
 *                     type: string
 *                     description: Segundo nombre del empleado
 *                   primerApellido:
 *                     type: string
 *                     description: Primer apellido del empleado
 *                   segundoApellido:
 *                     type: string
 *                     description: Segundo apellido del empleado
 *                   correo:
 *                     type: string
 *                     description: Correo electrónico del Empleado
 *                   telefonos:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         telefono:
 *                           type: string
 *                           description: Número de teléfono del Empleado
 *                   direcciones:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         direccion:
 *                           type: string
 *                           description: Dirección del Empleado
 *                         longitud:
 *                           type: number
 *                           format: float
 *                           description: Latitud de la dirección
 *                         latitud:
 *                            type: number
 *                            format: float
 *                            description: Longitud de la dirección
 */

router.get('/listar', empleadosController.getEmpleados);
/**
 * @swagger
 * /empleados/buscarid:
 *   get:
 *     summary: Obtiene la lista de Empleados
 *     tags: [Empleados]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del Empleado
 *     responses:
 *       200:
 *         description: Lista de Empleados obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del Empleado
 *                   primerNombre:
 *                     type: string
 *                     description: Primer nombre del empleado
 *                   segundoNombre:
 *                     type: string
 *                     description: Segundo nombre del empleado
 *                   primerApellido:
 *                     type: string
 *                     description: Primer apellido del empleado
 *                   segundoApellido:
 *                     type: string
 *                     description: Segundo apellido del empleado
 *                   correo:
 *                     type: string
 *                     description: Correo electrónico del Empleado
 *                   telefonos:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         telefono:
 *                           type: string
 *                           description: Número de teléfono del Empleado
 *                   direcciones:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         direccion:
 *                           type: string
 *                           description: Dirección del Empleado
 *                         longitud:
 *                           type: number
 *                           format: float
 *                           description: Latitud de la dirección
 *                         latitud:
 *                            type: number
 *                            format: float
 *                            description: Longitud de la dirección
 */

router.get('/buscarid', empleadoIdValidation, empleadosController.getEmpleadoId);

/**
 * @swagger
 * /empleados/buscarid:
 *   get:
 *     summary: Obtiene la lista de Empleados
 *     tags: [Empleados]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del Empleado
 *     responses:
 *       200:
 *         description: Lista de Empleados obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del Empleado
 *                   primerNombre:
 *                     type: string
 *                     description: Primer nombre del empleado
 *                   segundoNombre:
 *                     type: string
 *                     description: Segundo nombre del empleado
 *                   primerApellido:
 *                     type: string
 *                     description: Primer apellido del empleado
 *                   segundoApellido:
 *                     type: string
 *                     description: Segundo apellido del empleado
 *                   correo:
 *                     type: string
 *                     description: Correo electrónico del Empleado
 *                   telefonos:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         telefono:
 *                           type: string
 *                           description: Número de teléfono del Empleado
 *                   direcciones:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         direccion:
 *                           type: string
 *                           description: Dirección del Empleado
 *                         longitud:
 *                           type: number
 *                           format: float
 *                           description: Latitud de la dirección
 *                         latitud:
 *                            type: number
 *                            format: float
 *                            description: Longitud de la dirección
 */

router.get('/buscarfiltro', 
    query('filtro').notEmpty().withMessage('El filtro es obligatorio')
    .isLength({ min: 3, max: 50 }).withMessage('La cantidad de caracteres permitida en el filtro es de 3 - 50'),
    empleadosController.getEmpleadoFiltro);

/**
 * @swagger
 * /empleados/buscarid:
 *   get:
 *     summary: Obtiene la lista de Empleados
 *     tags: [Empleados]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del Empleado
 *     responses:
 *       200:
 *         description: Lista de Empleados obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del Empleado
 *                   primerNombre:
 *                     type: string
 *                     description: Primer nombre del empleado
 *                   segundoNombre:
 *                     type: string
 *                     description: Segundo nombre del empleado
 *                   primerApellido:
 *                     type: string
 *                     description: Primer apellido del empleado
 *                   segundoApellido:
 *                     type: string
 *                     description: Segundo apellido del empleado
 *                   correo:
 *                     type: string
 *                     description: Correo electrónico del Empleado
 *                   telefonos:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         telefono:
 *                           type: string
 *                           description: Número de teléfono del Empleado
 *                   direcciones:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         direccion:
 *                           type: string
 *                           description: Dirección del Empleado
 *                         longitud:
 *                           type: number
 *                           format: float
 *                           description: Latitud de la dirección
 *                         latitud:
 *                            type: number
 *                            format: float
 *                            description: Longitud de la dirección
 */

router.get('/buscarid', empleadoIdValidation, empleadosController.getEmpleadoId);

/**
 * @swagger
 * /empleados/buscarid:
 *   get:
 *     summary: Obtiene la lista de Empleados
 *     tags: [Empleados]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del Empleado
 *     responses:
 *       200:
 *         description: Lista de Empleados obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del Empleado
 *                   primerNombre:
 *                     type: string
 *                     description: Primer nombre del empleado
 *                   segundoNombre:
 *                     type: string
 *                     description: Segundo nombre del empleado
 *                   primerApellido:
 *                     type: string
 *                     description: Primer apellido del empleado
 *                   segundoApellido:
 *                     type: string
 *                     description: Segundo apellido del empleado
 *                   correo:
 *                     type: string
 *                     description: Correo electrónico del Empleado
 *                   telefonos:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         telefono:
 *                           type: string
 *                           description: Número de teléfono del Empleado
 *                   direcciones:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         direccion:
 *                           type: string
 *                           description: Dirección del Empleado
 *                         longitud:
 *                           type: number
 *                           format: float
 *                           description: Latitud de la dirección
 *                         latitud:
 *                            type: number
 *                            format: float
 *                            description: Longitud de la dirección
 */

router.get('/buscarfiltro', 
    query('filtro').notEmpty().withMessage('El filtro es obligatorio')
    .isLength({ min: 3, max: 50 }).withMessage('La cantidad de caracteres permitida en el filtro es de 3 - 50'),
    empleadosController.getEmpleadoFiltro);


/**
 * @swagger
 * /empleados/guardar:
 *   post:
 *     summary: Crea un nuevo Empleado
 *     tags: [Empleados]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 description: Nombre de usuario
 *               tipoUsuario:
 *                 type: string
 *                 description: Tipo de usuario (Empleado)
 *                 example: Empleado
 *               contrasena:
 *                 type: string
 *                 description: Contraseña de usuario
 *               primerNombre:
 *                 type: string
 *                 description: Primer nombre del cliente
 *               segundoNombre:
 *                 type: string
 *                 description: Segundo nombre del cliente
 *               primerApellido:
 *                 type: string
 *                 description: Primer apellido del cliente
 *               segundoApellido:
 *                 type: string
 *                 description: Segundo apellido del cliente
 *               correo:
 *                 type: string
 *                 description: Correo electrónico del Empleado
 *               rtn:
 *                 type: string
 *                 description: Número de RTN del Empleado
 *               identidad:
 *                 type: string
 *                 description: Número de Identidad del cliente
 *               genero:
 *                 type: string
 *                 enum: ['Masculino', 'Femenino']
 *                 description: Genero del cliente (Masculino, Femenino)
 *               telefonos:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     telefono:
 *                       type: string
 *                       description: Número de teléfono del Empleado
 *               direcciones:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     direccion:
 *                       type: string
 *                       description: Dirección del Empleado
 *                     longitud:
 *                       type: number
 *                       format: float
 *                       description: Latitud de la dirección
 *                     latitud:
 *                       type: number
 *                       format: float
 *                       description: Longitud de la dirección
 *               cargoId:
 *                 type: integer
 *                 description: ID del cargo asociado al Empleado (debe ser un número entero positivo)
 *     responses:
 *       201:
 *         description: Empleado creado con éxito
 *       400:
 *         description: Error en la validación de los datos
 */

router.post('/guardar', usuarioValidationRules, empleadoValidationRules, empleadosController.createEmpleado);

/**
 * @swagger
 *  /empleados/editar:
 *   put:
 *     summary: Actualiza un Empleado existente
 *     tags: [Empleados]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del Empleado
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               primerNombre:
 *                 type: string
 *                 description: Primer nombre del Empleado
 *               primerApellido:
 *                 type: string
 *                 description: Primer apellido del Empleado
 *               correo:
 *                 type: string
 *                 description: Correo electrónico del Empleado
 *               rtn:
 *                 type: string
 *                 description: Número de RTN del Empleado
 *               identidad:
 *                 type: string
 *                 description: Número de Identidad del cliente
 *               genero:
 *                 type: string
 *                 enum: ['Masculino', 'Femenino']
 *                 description: Genero del cliente (Masculino, Femenino)
 *               telefonos:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     telefono:
 *                       type: string
 *                       description: Número de teléfono del Empleado
 *               direcciones:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     direccion:
 *                       type: string
 *                       description: Dirección del Empleado
 *                     longitud:
 *                       type: number
 *                       format: float
 *                       description: Latitud de la dirección
 *                     latitud:
 *                       type: number
 *                       format: float
 *                       description: Longitud de la dirección
 *               cargoId:
 *                 type: integer
 *                 description: ID del cargo asociado al Empleado (debe ser un número entero positivo)
 *     responses:
 *       200:
 *         description: Empleado actualizado con éxito
 *       400:
 *         description: Error en la validación de los datos
 */
router.put('/editar', [...empleadoIdValidation, ...empleadoValidationRules], empleadosController.updateEmpleado);

/**
 * @swagger
 *  /empleados/eliminar:
 *   delete:
 *     summary: Elimina un Empleado por su ID
 *     tags: [Empleados]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del Empleado
 *     responses:
 *       200:
 *         description: Empleado eliminado con éxito
 *       400:
 *         description: Error en la validación del ID
 */
router.delete('/eliminar', empleadoIdValidation, empleadosController.deleteEmpleado);

module.exports = router;