const express = require('express');
const { body, query } = require('express-validator');
const router = express.Router();
const usuarioController = require('../../controllers/usuarios/controladorUsuarios');
const Usuario = require('../../models/usuarios/usuario');

const validarPin = [
  body('correo').isEmail().withMessage('Debe enviar un correo valido')
    .custom(async (value) => {
      if (value) {
        const buscarUsuario = await Usuario.findOne({ where: { correo: value } });
        if (!buscarUsuario) {
          throw new Error('Usuario no encontrado');
        }
      }
    }),
];

const validarRecuperacion = [
  body('correo').isEmail().withMessage('Debe enviar un correo valido'),
  body('pin').isLength({ min: 6, max: 6 }).isHexadecimal().withMessage('El pin contiene un valor incorrecto'),
  body('contrasena').isLength({ min: 6, max: 12 }).withMessage('La cantidad de caracteres permitida en la contrseña es de 6 - 12')
];

const validacionEstado = [
  query('estado').isIn(['Activo', 'Bloqueado', 'Inactivo', 'Logeado']).withMessage('El estado selecionado no es el correcto')
];

const usuarioValidationRules = [
  body('login').notEmpty().withMessage('El nombre de usuario es obligatorio')
    .isLength({ min: 3, max: 50 }).withMessage('La cantidad de caracteres permitida en el nombre de usuario es de 3 - 50'),
  body('contrasena').isLength({ min: 6, max: 12 }).withMessage('La cantidad de caracteres permitida en la contraseña es de 6 - 12'),
];

/**
 * @swagger
 * tags:
 *   name: Usuarios
 *   description: Operaciones relacionadas con los usuarios
 */

/**
 * @swagger
 * /usuarios/clientes:
 *   get:
 *     summary: Obtiene la lista de usuarios por cliente
 *     tags: [Usuarios]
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
 *                   primerApellido:
 *                     type: string
 *                     description: Primer apellido del cliente
 *                   correo:
 *                     type: string
 *                     description: Correo electrónico del cliente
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
 */
router.get('/clientes', usuarioController.getUsuariosClientes);

/**
 * @swagger
 * /usuarios/clientes/estado:
 *   get:
 *     summary: Obtiene clientes filtrados por estado
 *     tags: [Usuarios]
 *     parameters:
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *           enum: [Activo, Bloqueado, Inactivo, Logeado]
 *         required: true
 *         description: Estado del cliente a buscar
 *     responses:
 *       200:
 *         description: Lista de clientes filtrados obtenida con éxito
 */
router.get('/clientes/estado', validacionEstado, usuarioController.getUsuariosClientesEstado);
/**
 * @swagger
 * /usuarios/empleados:
 *   get:
 *     summary: Obtiene la lista de empleados
 *     tags: [Usuarios]
 *     responses:
 *       200:
 *         description: Lista de empleados obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del empleado
 *                   nombre:
 *                     type: string
 *                     description: Nombre del empleado
 *                   correo:
 *                     type: string
 *                     description: Correo electrónico del empleado
 */
router.get('/empleados', usuarioController.getUsuariosEmpleados);
/**
 * @swagger
 * /usuarios/empleados/estado:
 *   get:
 *     summary: Obtiene empleados filtrados por estado
 *     tags: [Usuarios]
 *     parameters:
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *           enum: [Activo, Bloqueado, Inactivo, Logeado]
 *         required: true
 *         description: Estado del empleado a buscar
 *     responses:
 *       200:
 *         description: Lista de empleados filtrados obtenida con éxito
 */
router.get('/empleados/estado', validacionEstado, usuarioController.getUsuariosEmpleadosEstado);
/**
 * @swagger
 * /usuarios/pin:
 *   post:
 *     summary: Enviar PIN de recuperación
 *     tags: [Usuarios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               correo:
 *                 type: string
 *                 description: Correo electrónico del usuario
 *     responses:
 *       200:
 *         description: PIN enviado con éxito
 */
router.post('/pin', validarPin, usuarioController.recuperarContrasena);
/**
 * @swagger
 * /usuarios/actualizar/contrasena:
 *   post:
 *     summary: Actualizar la contraseña utilizando un PIN de recuperación
 *     tags: [Usuarios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               correo:
 *                 type: string
 *                 description: Correo electrónico del usuario
 *               pin:
 *                 type: string
 *                 description: PIN de recuperación enviado al usuario
 *               contrasena:
 *                 type: string
 *                 description: Nueva contraseña del usuario
 *     responses:
 *       200:
 *         description: Contraseña actualizada con éxito
 */
router.post('/actualizar/contrasena', validarRecuperacion, usuarioController.updateContrasena);
/**
 * @swagger
 * /usuarios/iniciarsesion:
 *   post:
 *     summary: Inicio de sesión de usuario
 *     tags: [Usuarios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               login:
 *                 type: string
 *                 description: Nombre de usuario
 *               tipoUsuario:
 *                 type: string
 *                 enum: [Cliente, Empleado]
 *                 description: Tipo de usuario, puede ser Cliente o Empleado
 *               correo:
 *                 type: string
 *                 description: Correo electrónico del usuario
 *               contrasena:
 *                 type: string
 *                 description: Contraseña del usuario
 *     responses:
 *       200:
 *         description: Inicio de sesión exitoso
 *       401:
 *         description: Credenciales incorrectas
 */

router.post('/iniciarsesion', usuarioValidationRules, usuarioController.InicioSesion);

module.exports = router;
