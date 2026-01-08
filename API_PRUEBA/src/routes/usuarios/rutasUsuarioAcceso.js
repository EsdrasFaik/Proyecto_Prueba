const express = require('express');
const { body, query } = require('express-validator');
const router = express.Router();
const accesoControler = require('../../controllers/usuarios/controladorUsuarioAccesos');
const UsuarioAccesos = require('../../models/usuarios/usuarioAcceso');
const Usuario = require('../../models/usuarios/usuario');

const permisosValidos = [
    'Nuevo', 'Buscar', 'Editar', 'Eliminar', 'Ver',
    'Cargos', 'Tipos', 'Mis Citas', 'Ver mis citas',
    'Anular', 'Apertura', 'Cierre'
];

const accesoValidationRules = [
    body('usuarioId')
        .isInt().withMessage('El usuarioId debe ser un número entero')
        .custom(async (value) => {
            const usuario = await Usuario.findByPk(value);
            if (!usuario) throw new Error('Usuario no encontrado');
        }),
    body('accesos')
        .isArray({ min: 1 }).withMessage('Debe proporcionar al menos un acceso válido'),
    body('accesos.*.ruta')
        .isString().withMessage('La ruta debe ser una cadena de texto')
        .notEmpty().withMessage('La ruta es obligatoria')
        .isLength({ max: 100 }).withMessage('La ruta no puede tener más de 100 caracteres'),
    body('accesos.*.permisos')
        .isArray({ min: 1 }).withMessage('Debe incluir al menos un permiso')
        .custom((permisos) => {
            return permisos.every(p => permisosValidos.includes(p));
        }).withMessage(`Los permisos deben ser uno de los siguientes: ${permisosValidos.join(', ')}`),
    body('accesos.*.estado')
        .isIn(['Activo', 'Bloqueado'])
        .withMessage('El estado debe ser "Activo" o "Bloqueado"')
];

const accesoIdValidation = [
    query('id').isInt().withMessage('El ID debe ser un número entero')
        .custom(async (value) => {
            if (value) {
                const buscarAcceso = await UsuarioAccesos.findByPk(value);
                if (!buscarAcceso) {
                    throw new Error('Acceso no encontrado');
                }
            }
        }),
];
/**
 * @swagger
 * tags:
 *   name: UsuarioAcceso
 *   description: Gestión de accesos de usuarios
 */

/**
 * @swagger
 * /accesos/listar:
 *   get:
 *     summary: Obtiene la lista de accesos de los usuarios
 *     tags: [UsuarioAcceso]
 *     responses:
 *       200:
 *         description: Lista de accesos obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del acceso
 *                   usuarioId:
 *                     type: integer
 *                     description: ID del usuario asociado
 *                   ruta:
 *                     type: string
 *                     description: Ruta asociada al acceso
 *                   permisos:
 *                     type: array
 *                     items:
 *                       type: string
 *                     description: Permisos del usuario en la ruta
 *                   estado:
 *                     type: string
 *                     enum: ['Activo', 'Bloqueado']
 *                     description: Estado del acceso
 */
router.get('/listar', accesoControler.getUsuarioAccesos);

/**
 * @swagger
 * /accesos/guardar:
 *   post:
 *     summary: Crea nuevos accesos para un usuario
 *     tags: [UsuarioAcceso]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - usuarioId
 *               - accesos
 *             properties:
 *               usuarioId:
 *                 type: integer
 *                 description: ID del usuario al que se le asignarán los accesos
 *               accesos:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - ruta
 *                     - permisos
 *                     - estado
 *                   properties:
 *                     ruta:
 *                       type: string
 *                       description: Ruta del módulo al que tendrá acceso
 *                     permisos:
 *                       type: array
 *                       items:
 *                         type: string
 *                         enum: ['Nuevo', 'Buscar', 'Editar', 'Eliminar', 'Ver', 'Cargos', 'Tipos', 'Mis Citas', 'Ver mis citas', 'Anular', 'Apertura', 'Cierre']
 *                       description: Permisos asignados a la ruta
 *                     estado:
 *                       type: string
 *                       enum: [Activo, Bloqueado]
 *                       description: Estado del acceso
 *     responses:
 *       201:
 *         description: Accesos creados correctamente
 *       400:
 *         description: Error en la validación de los datos
 *       500:
 *         description: Error interno del servidor
 */
router.post('/guardar', accesoValidationRules, accesoControler.createUsuarioAccesos);

/**
 * @swagger
 * /accesos/editar:
 *   put:
 *     summary: Reemplaza todos los accesos de un usuario
 *     tags: [UsuarioAcceso]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - usuarioId
 *               - accesos
 *             properties:
 *               usuarioId:
 *                 type: integer
 *                 description: ID del usuario cuyos accesos serán reemplazados
 *               accesos:
 *                 type: array
 *                 description: Lista de accesos a asignar
 *                 items:
 *                   type: object
 *                   required:
 *                     - ruta
 *                     - permisos
 *                     - estado
 *                   properties:
 *                     ruta:
 *                       type: string
 *                       description: Ruta base del acceso (ej. /app/admin/empleados)
 *                     permisos:
 *                       type: array
 *                       items:
 *                         type: string
 *                         enum: ['Nuevo', 'Buscar', 'Editar', 'Eliminar', 'Ver', 'Cargos', 'Tipos', 'Mis Citas', 'Ver mis citas', 'Anular', 'Apertura', 'Cierre']
 *                       description: Lista de permisos asignados a la ruta
 *                     estado:
 *                       type: string
 *                       enum: [Activo, Bloqueado]
 *                       description: Estado del acceso
 *     responses:
 *       200:
 *         description: Accesos actualizados correctamente
 *       400:
 *         description: Error en la validación o datos incompletos
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.put('/editar', accesoIdValidation, accesoValidationRules, accesoControler.updateUsuarioAccesos);

/**
 * @swagger
 * /accesos/eliminar:
 *   delete:
 *     summary: Elimina un acceso de usuario según usuarioId y ruta
 *     tags: [UsuarioAcceso]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del usuario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ruta
 *             properties:
 *               ruta:
 *                 type: string
 *                 description: Ruta del acceso a eliminar
 *     responses:
 *       200:
 *         description: Acceso eliminado correctamente
 *       400:
 *         description: Error en la validación de los datos
 *       404:
 *         description: Acceso no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/eliminar', accesoIdValidation, accesoControler.deleteUsuarioAcceso);

module.exports = router;