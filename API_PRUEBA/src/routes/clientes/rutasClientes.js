const express = require('express');
const { body, query, param } = require('express-validator');
const router = express.Router();
const clientesController = require('../../controllers/clientes/controladorClientes');
const Cliente = require('../../models/clientes/cliente');
const Usuario = require('../../models/usuarios/usuario');

// Reglas de validación
const clienteValidationRules = [
  body('primerNombre')
    .notEmpty().withMessage('El primer nombre es obligatorio')
    .isLength({ min: 3, max: 50 }).withMessage('El primer nombre debe tener entre 3 y 50 caracteres'),
  body('segundoNombre')
    .optional({checkFalsy:true})
    .isLength({ min: 3, max: 50 }).withMessage('El segundo nombre debe tener entre 3 y 50 caracteres'),
  body('primerApellido')
    .notEmpty().withMessage('El primer apellido es obligatorio')
    .isLength({ min: 3, max: 50 }).withMessage('El primer apellido debe tener entre 3 y 50 caracteres'),
  body('segundoApellido')
    .optional({checkFalsy:true})
    .isLength({ min: 3, max: 50 }).withMessage('El segundo apellido debe tener entre 3 y 50 caracteres'),
  body('rtn')
    .isString().withMessage('El RTN debe ser una cadena de texto'),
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

const clienteIdValidation = [
  query('id').isInt().withMessage('El ID debe ser un número entero')
    .custom(async (value) => {
      if (value) {
        const buscarCliente = await Cliente.findByPk(value);
        if (!buscarCliente) {
          throw new Error('Cliente no encontrado');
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
  body('tipoUsuario').isIn(['Cliente']).withMessage('El tipo de usuario solo permite Cliente'),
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
 *   name: Clientes
 *   description: Operaciones relacionadas con los clientes
 */

/**
 * @swagger
 * /clientes/listar:
 *   get:
 *     summary: Obtiene la lista de clientes
 *     tags: [Clientes]
 *     responses:
 *       200:
 *         description: Lista de clientes obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del cliente
 *                   primerNombre:
 *                     type: string
 *                     description: Primer nombre del cliente
 *                   segundoNombre:
 *                     type: string
 *                     description: Segundo nombre del cliente
 *                   primerApellido:
 *                     type: string
 *                     description: Primer apellido del cliente
 *                   segundoApellido:
 *                     type: string
 *                     description: Segundo apellido del cliente
 *                   correo:
 *                     type: string
 *                     description: Correo electrónico del cliente
 *                   rtn:
 *                     type: string
 *                     description: Número de RTN del cliente
 *                   identidad:
 *                     type: string
 *                     description: Número de Identidad del cliente
 *                   genero:
 *                     type: string
 *                     enum: ['Masculino', 'Femenino']
 *                     description: Genero del cliente (Masculino, Femenino)
 *                   telefonos:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         telefono:
 *                           type: string
 *                           description: Número de teléfono del cliente
 *                   direcciones:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         direccion:
 *                           type: string
 *                           description: Dirección del cliente
 *                         longitud:
 *                           type: number
 *                           format: float
 *                           description: Latitud de la dirección
 *                         latitud:
 *                           type: number
 *                           format: float
 *                           description: Longitud de la dirección
 */
router.get('/listar', clientesController.getClientes);

/**
 * @swagger
 * /clientes/guardar:
 *   post:
 *     summary: Crea un nuevo cliente
 *     tags: [Clientes]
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
 *                 description: Cliente o Empleado
 *                 example: Cliente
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
 *                 description: Correo electrónico del cliente
 *               rtn:
 *                 type: string
 *                 description: Número de RTN del cliente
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
 *                       description: Número de teléfono del cliente
 *               direcciones:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     direccion:
 *                       type: string
 *                       description: Dirección del cliente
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
 *         description: Cliente creado con éxito
 *       400:
 *         description: Error en la validación de los datos
 */

router.post('/guardar', usuarioValidationRules, clienteValidationRules, clientesController.createCliente);

/**
 * @swagger
 * /clientes/editar:
 *   put:
 *     summary: Actualiza un cliente existente
 *     tags: [Clientes]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del cliente
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               primerNombre:
 *                 type: string
 *                 description: Primer nombre del cliente
 *               SegundoNombre:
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
 *                 description: Correo electrónico del cliente
 *               rtn:
 *                 type: string
 *                 description: Número de RTN del cliente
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
 *                       description: Número de teléfono del cliente
 *               direcciones:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     direccion:
 *                       type: string
 *                       description: Dirección del cliente
 *                     longitud:
 *                        type: number
 *                        format: float
 *                        description: Latitud de la dirección
 *                     latitud:
 *                        type: number
 *                        format: float
 *                        description: Longitud de la dirección
 *     responses:
 *       200:
 *         description: Cliente actualizado con éxito
 *       400:
 *         description: Error en la validación de los datos
 */
router.put('/editar', [...clienteIdValidation, ...clienteValidationRules], clientesController.updateCliente);

/**
 * @swagger
 * /clientes/eliminar:
 *   delete:
 *     summary: Elimina un cliente por su ID
 *     tags: [Clientes]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del cliente
 *     responses:
 *       200:
 *         description: Cliente eliminado con éxito
 *       400:
 *         description: Error en la validación del ID
 */
router.delete('/eliminar', clienteIdValidation, clientesController.deleteCliente);
module.exports = router;