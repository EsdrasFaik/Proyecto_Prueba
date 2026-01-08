const express = require('express');
const { body, query } = require('express-validator');
const router = express.Router();
const meserosController = require('../../controllers/meseros/controladorMeseros');
const Mesero = require('../../models/meseros/mesero');
const Usuario = require('../../models/usuarios/usuario');

// Reglas de validación
const meseroValidationRules = [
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
];

const meseroIdValidation = [
    query('id').isInt().withMessage('El ID debe ser un número entero')
        .custom(async (value) => {
            if (value) {
                const buscarMesero = await Mesero.findByPk(value);
                if (!buscarMesero) {
                    throw new Error('Mesero no encontrado');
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
    body('tipoUsuario').isIn(['Mesero']).withMessage('El tipo de usuario solo permite Mesero'),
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
 *   name: Meseros
 *   description: Operaciones relacionadas con los Meseros
 */

/**
 * @swagger
 * /meseros/listar:
 *   get:
 *     summary: Obtiene la lista de Meseros
 *     tags: [Meseros]
 *     responses:
 *       200:
 *         description: Lista de Meseros obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del Mesero
 *                   primerNombre:
 *                     type: string
 *                     description: Primer nombre del mesero
 *                   segundoNombre:
 *                     type: string
 *                     description: Segundo nombre del mesero
 *                   primerApellido:
 *                     type: string
 *                     description: Primer apellido del mesero
 *                   segundoApellido:
 *                     type: string
 *                     description: Segundo apellido del mesero
 *                   correo:
 *                     type: string
 *                     description: Correo electrónico del Mesero
 *                   telefonos:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         telefono:
 *                           type: string
 *                           description: Número de teléfono del Mesero
 *                   direcciones:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         direccion:
 *                           type: string
 *                           description: Dirección del Mesero
 *                         longitud:
 *                           type: number
 *                           format: float
 *                           description: Latitud de la dirección
 *                         latitud:
 *                            type: number
 *                            format: float
 *                            description: Longitud de la dirección
 */

router.get('/listar', meserosController.getMeseros);

/**
 * @swagger
 * /meseros/buscarid:
 *   get:
 *     summary: Obtiene un Mesero por su ID
 *     tags: [Meseros]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del Mesero
 *     responses:
 *       200:
 *         description: Mesero obtenido con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   description: ID del Mesero
 *                 primerNombre:
 *                   type: string
 *                   description: Primer nombre del mesero
 *                 segundoNombre:
 *                   type: string
 *                   description: Segundo nombre del mesero
 *                 primerApellido:
 *                   type: string
 *                   description: Primer apellido del mesero
 *                 segundoApellido:
 *                   type: string
 *                   description: Segundo apellido del mesero
 *                 correo:
 *                   type: string
 *                   description: Correo electrónico del Mesero
 *                 telefonos:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       telefono:
 *                         type: string
 *                         description: Número de teléfono del Mesero
 *                 direcciones:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       direccion:
 *                         type: string
 *                         description: Dirección del Mesero
 *                       longitud:
 *                         type: number
 *                         format: float
 *                         description: Latitud de la dirección
 *                       latitud:
 *                          type: number
 *                          format: float
 *                          description: Longitud de la dirección
 */

router.get('/buscarid', meseroIdValidation, meserosController.getMeseroId);

/**
 * @swagger
 * /meseros/buscarfiltro:
 *   get:
 *     summary: Busca meseros por nombre o apellido
 *     tags: [Meseros]
 *     parameters:
 *       - in: query
 *         name: filtro
 *         schema:
 *           type: string
 *         required: true
 *         description: Texto para filtrar meseros por nombre o apellido
 *     responses:
 *       200:
 *         description: Lista de meseros que coinciden con el filtro
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del Mesero
 *                   primerNombre:
 *                     type: string
 *                     description: Primer nombre del mesero
 *                   segundoNombre:
 *                     type: string
 *                     description: Segundo nombre del mesero
 *                   primerApellido:
 *                     type: string
 *                     description: Primer apellido del mesero
 *                   segundoApellido:
 *                     type: string
 *                     description: Segundo apellido del mesero
 *                   correo:
 *                     type: string
 *                     description: Correo electrónico del Mesero
 *                   telefonos:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         telefono:
 *                           type: string
 *                           description: Número de teléfono del Mesero
 *                   direcciones:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         direccion:
 *                           type: string
 *                           description: Dirección del Mesero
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
    meserosController.getMeseroFiltro);

/**
 * @swagger
 * /meseros/guardar:
 *   post:
 *     summary: Crea un nuevo Mesero
 *     tags: [Meseros]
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
 *                 description: Tipo de usuario (Mesero)
 *                 example: Mesero
 *               contrasena:
 *                 type: string
 *                 description: Contraseña de usuario
 *               primerNombre:
 *                 type: string
 *                 description: Primer nombre del mesero
 *               segundoNombre:
 *                 type: string
 *                 description: Segundo nombre del mesero
 *               primerApellido:
 *                 type: string
 *                 description: Primer apellido del mesero
 *               segundoApellido:
 *                 type: string
 *                 description: Segundo apellido del mesero
 *               correo:
 *                 type: string
 *                 description: Correo electrónico del Mesero
 *               rtn:
 *                 type: string
 *                 description: Número de RTN del Mesero
 *               identidad:
 *                 type: string
 *                 description: Número de Identidad del mesero
 *               genero:
 *                 type: string
 *                 enum: ['Masculino', 'Femenino']
 *                 description: Genero del mesero (Masculino, Femenino)
 *               telefonos:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     telefono:
 *                       type: string
 *                       description: Número de teléfono del Mesero
 *               direcciones:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     direccion:
 *                       type: string
 *                       description: Dirección del Mesero
 *                     longitud:
 *                       type: number
 *                       format: float
 *                       description: Latitud de la dirección
 *                     latitud:
 *                       type: number
 *                       format: float
 *                       description: Longitud de la dirección
 *     responses:
 *       201:
 *         description: Mesero creado con éxito
 *       400:
 *         description: Error en la validación de los datos
 */

router.post('/guardar', usuarioValidationRules, meseroValidationRules, meserosController.createMesero);

/**
 * @swagger
 * /meseros/editar:
 *   put:
 *     summary: Actualiza un Mesero existente
 *     tags: [Meseros]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del Mesero
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               primerNombre:
 *                 type: string
 *                 description: Primer nombre del Mesero
 *               primerApellido:
 *                 type: string
 *                 description: Primer apellido del Mesero
 *               correo:
 *                 type: string
 *                 description: Correo electrónico del Mesero
 *               rtn:
 *                 type: string
 *                 description: Número de RTN del Mesero
 *               identidad:
 *                 type: string
 *                 description: Número de Identidad del mesero
 *               genero:
 *                 type: string
 *                 enum: ['Masculino', 'Femenino']
 *                 description: Genero del mesero (Masculino, Femenino)
 *               telefonos:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     telefono:
 *                       type: string
 *                       description: Número de teléfono del Mesero
 *               direcciones:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     direccion:
 *                       type: string
 *                       description: Dirección del Mesero
 *                     longitud:
 *                       type: number
 *                       format: float
 *                       description: Latitud de la dirección
 *                     latitud:
 *                       type: number
 *                       format: float
 *                       description: Longitud de la dirección
 *     responses:
 *       200:
 *         description: Mesero actualizado con éxito
 *       400:
 *         description: Error en la validación de los datos
 */
router.put('/editar', [...meseroIdValidation, ...meseroValidationRules], meserosController.updateMesero);

/**
 * @swagger
 * /meseros/eliminar:
 *   delete:
 *     summary: Elimina un Mesero por su ID
 *     tags: [Meseros]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del Mesero
 *     responses:
 *       200:
 *         description: Mesero eliminado con éxito
 *       400:
 *         description: Error en la validación del ID
 */
router.delete('/eliminar', meseroIdValidation, meserosController.deleteMesero);

module.exports = router;