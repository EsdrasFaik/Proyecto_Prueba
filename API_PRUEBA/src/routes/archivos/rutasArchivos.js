const express = require('express');
const { body, query } = require('express-validator');
const router = express.Router();

// Importar el controlador (asegúrate que la ruta sea correcta según tu estructura)
const archivosController = require('../../controllers/archivos/controladorArchivos');

// Importar solo los Modelos necesarios
const Cliente = require('../../models/clientes/cliente');
const Mesero = require('../../models/meseros/mesero');
const Empleado = require('../../models/empleados/empleado');

// --- REGLAS DE VALIDACIÓN GENERALES ---

// Validar que se envíe el campo 'imagen' (aunque Multer lo maneja, esto es un doble check)
const imagenValidationRules = [
    // Nota: Multer pone el archivo en req.file, express-validator revisa req.body.
    // Esta validación es útil solo si esperas algo más en el body. 
    // Si falla, Multer suele rechazarlo antes.
];

// Validación ID Cliente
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

// Validación ID Mesero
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

// Validación ID Empleado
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

/**
 * @swagger
 * tags:
 *   name: Archivos
 *   description: Operaciones relacionadas con los archivos
 */

/**
 * @swagger
 * /archivos/imagen/cliente:
 *   put:
 *     summary: Actualiza la imagen del cliente
 *     tags: [Archivos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema: 
 *             type: object
 *             properties:
 *               imagen:         # Asegúrate de que este nombre coincida con el campo que espera Multer
 *                 type: string
 *                 format: binary
 *                 description: La nueva imagen del cliente
 *               note:
 *                 type: string
 *                 description: Nota adicional sobre la imagen
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: El ID del cliente a actualizar
 *     responses:
 *       200:
 *         description: Imagen actualizada correctamente
 *       400:
 *         description: Error al actualizar la imagen
 */

router.put(
  '/imagen/cliente', 
  imagenValidationRules, 
  clienteIdValidation, 
  archivosController.validarImagenCliente, 
  archivosController.actualizarImagenCliente
);
/**
 * @swagger
 * /archivos/imagen/mesero:
 *   put:
 *     summary: Actualiza la imagen de un mesero
 *     tags: [Archivos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema: 
 *             type: object
 *             properties:
 *               imagen:
 *                 type: string
 *                 format: binary
 *                 description: Imagen del mesero 
 *               nota:
 *                 type: string
 *                 description: Observación opcional sobre la imagen
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *           minimum: 1
 *         required: true
 *         description: ID del mesero a actualizar
 *         example: 1
 *     responses:
 *       200:
 *         description: Imagen del mesero actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   description: ID del mesero
 *                 imagen:
 *                   type: string
 *                   description: Nombre del archivo de imagen
 *       400:
 *         description: Error en la solicitud
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 msj:
 *                   type: string
 *                 error:
 *                   type: string
 *       404:
 *         description: Mesero no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.put(
  '/imagen/mesero',
  imagenValidationRules,
  meseroIdValidation,
  archivosController.validarImagenMesero,
  archivosController.actualizarImagenMesero
);
/**
 * @swagger
 * /archivos/imagen/empleado:
 *   put:
 *     summary: Actualiza la imagen del empleado
 *     tags: [Archivos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema: 
 *             type: object
 *             properties:
 *               imagen:         # Asegúrate de que este nombre coincida con el campo que espera Multer
 *                 type: string
 *                 format: binary
 *                 description: La nueva imagen del empleado
 *               note:
 *                 type: string
 *                 description: Nota adicional sobre la imagen
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: El ID del empleado a actualizar
 *     responses:
 *       200:
 *         description: Imagen actualizada correctamente
 *       400:
 *         description: Error al actualizar la imagen
 */
router.put(
  '/imagen/empleado', 
  imagenValidationRules, 
  empleadoIdValidation, 
  archivosController.validarImagenEmpleado, 
  archivosController.actualizarImagenEmpleado
);
module.exports = router;