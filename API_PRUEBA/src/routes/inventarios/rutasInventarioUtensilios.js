const express = require('express');
const { body, query } = require('express-validator');
const router = express.Router();
const inventariosUtensiliosController = require('../../controllers/inventarios/controladorInventarioUtensilio');
const Utensilio = require('../../models/utensilios/utensilio');
const InventarioFisicoUtensilio = require('../../models/inventarios/InventarioFisicoUtensilio');
const Empleado = require('../../models/empleados/empleado');

const inventarioUtensilioValidationRules = [
    body('fecha')
        .notEmpty().withMessage('La fecha es obligatoria')
        .isISO8601().withMessage('La fecha debe tener un formato válido (ISO 8601)'),
    body('estado')
        .optional()
        .isIn(['Activo', 'Anulada']).withMessage('El estado debe ser "Activo" o "Anulada"'),
    body('detalles.*.existenciaSistema')
        .optional()
        .isInt().withMessage('La existencia debe ser un número entero positivo'),
    body('detalles.*.existenciaActual')
        .optional()
        .isInt({ min: 0 }).withMessage('La existencia debe ser un número entero positivo'),
    body('detalles.*.balance')
        .notEmpty().withMessage('El balance es obligatorio')
        .isDecimal({ decimal_digits: '0,2' }).withMessage('El balance debe ser un número decimal con hasta dos decimales'),
    body('detalles.*.costo')
        .notEmpty().withMessage('El costo es obligatorio')
        .isDecimal({ decimal_digits: '0,2' }).withMessage('El costo debe ser un número decimal con hasta dos decimales'),
    body('detalles.*.cierre')
        .notEmpty().withMessage('El cierre es obligatorio')
        .isDecimal({ decimal_digits: '0,2' }).withMessage('El cierre debe ser un número decimal con hasta dos decimales'),
    body('detalles.*.utensilioId')
        .notEmpty().withMessage('El ID del utensilio es obligatorio')
        .isInt({ min: 1 }).withMessage('El ID del utensilio debe ser un número entero positivo')
        .custom(async (value) => {
            if (value) {
                const buscarUtensilio = await Utensilio.findOne({ where: { id: value } });
                if (!buscarUtensilio) {
                    throw new Error('El utensilioId no existe');
                }
            }
        }),
];

const inventarioUtensilioIdValidation = [
    query('id').isInt().withMessage('El ID debe ser un número entero')
        .custom(async (value) => {
            if (value) {
                const buscarInventario = await InventarioFisicoUtensilio.findByPk(value);
                if (!buscarInventario) {
                    throw new Error('Inventario no encontrado');
                }
            }
        }),
];

const inventarioUtensilioAnuladoRules = [
    body('inventarioId')
        .notEmpty().withMessage('El ID del inventario es obligatorio')
        .isInt().withMessage('El ID debe ser un número entero')
        .custom(async (value) => {
            const buscarInventario = await InventarioFisicoUtensilio.findByPk(value);
            if (!buscarInventario) {
                throw new Error('Inventario de utensilios no encontrado');
            }
        }),
    body('fechaHora')
        .notEmpty().withMessage('La fecha y hora es obligatoria')
        .isISO8601().withMessage('La fecha y hora debe estar en formato ISO8601'),
    body('empleadoId')
        .notEmpty().withMessage('El ID del empleado es obligatorio')
        .isInt().withMessage('El ID debe ser un número entero')
        .custom(async (value) => {
            const buscarEmpleado = await Empleado.findByPk(value);
            if (!buscarEmpleado) {
                throw new Error('Empleado no encontrado');
            }
        }),
    body('descripcion')
        .notEmpty().withMessage('La descripción es obligatoria')
        .isString().withMessage('La descripción debe ser una cadena de texto')
        .isLength({ max: 250 }).withMessage('La descripción no puede tener más de 250 caracteres'),
];

/**
 * @swagger
 * tags:
 *   name: Inventarios Utensilios
 *   description: Operaciones para gestionar inventarios físicos de utensilios
 */

/**
 * @swagger
 * /inventariosUtensilios/listar:
 *   get:
 *     summary: Obtiene la lista de inventarios de utensilios
 *     tags: [Inventarios Utensilios]
 *     responses:
 *       200:
 *         description: Lista de inventarios obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del inventario
 *                   fecha:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha del inventario
 *                   estado:
 *                     type: string
 *                     description: Estado del inventario ("Activo", "Anulada")
 *                   inventarioDetalleUtensilios:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           description: ID del detalle de inventario
 *                         existenciaSistema:
 *                           type: integer
 *                           description: Cantidad del utensilio en el sistema
 *                         existenciaActual:
 *                           type: integer
 *                           description: Cantidad del utensilio en el inventario físico
 *                         balance:
 *                           type: number
 *                           format: decimal
 *                           description: Diferencia entre sistema y físico
 *                         costo:
 *                           type: number
 *                           format: decimal
 *                           description: Costo unitario del utensilio
 *                         cierre:
 *                           type: number
 *                           format: decimal
 *                           description: Valor total del cierre
 *                         utensilio:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: integer
 *                               description: ID del utensilio
 *                             nombre:
 *                               type: string
 *                               description: Nombre del utensilio
 *                             descripcion:
 *                               type: string
 *                               description: Descripción del utensilio
 */
router.get('/listar', inventariosUtensiliosController.getInventariosUtensilios);

/**
 * @swagger
 * /inventariosUtensilios/guardar:
 *   post:
 *     summary: Crea un nuevo inventario físico de utensilios
 *     tags: [Inventarios Utensilios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fecha
 *               - estado
 *               - detalles
 *             properties:
 *               fecha:
 *                 type: string
 *                 format: date
 *                 description: Fecha del inventario
 *               estado:
 *                 type: string
 *                 enum: [Activo, Anulada]
 *                 description: Estado inicial del inventario
 *               detalles:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - utensilioId
 *                     - existenciaSistema
 *                     - existenciaActual
 *                     - balance
 *                     - costo
 *                     - cierre
 *                   properties:
 *                     utensilioId:
 *                       type: integer
 *                       description: ID del utensilio
 *                     existenciaSistema:
 *                       type: integer
 *                       description: Existencia registrada en el sistema
 *                     existenciaActual:
 *                       type: integer
 *                       description: Existencia contada físicamente
 *                     balance:
 *                       type: number
 *                       format: float
 *                       description: Diferencia entre sistema y físico
 *                     costo:
 *                       type: number
 *                       format: float
 *                       description: Costo unitario del utensilio
 *                     cierre:
 *                       type: number
 *                       format: float
 *                       description: Valor total del cierre
 *     responses:
 *       201:
 *         description: Inventario creado correctamente
 *       400:
 *         description: Error de validación o datos incompletos
 *       500:
 *         description: Error del servidor al guardar el inventario
 */
router.post('/guardar', inventarioUtensilioValidationRules, inventariosUtensiliosController.createInventarioUtensilio);

/**
 * @swagger
 * /inventariosUtensilios/anular:
 *   post:
 *     summary: Anula un inventario de utensilios existente
 *     tags: [Inventarios Utensilios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - inventarioId
 *               - empleadoId
 *               - descripcion
 *             properties:
 *               inventarioId:
 *                 type: integer
 *                 description: ID del inventario a anular
 *               empleadoId:
 *                 type: integer
 *                 description: ID del empleado que realiza la anulación
 *               descripcion:
 *                 type: string
 *                 description: Motivo de la anulación
 *               fechaHora:
 *                 type: string
 *                 format: date-time
 *                 description: Fecha y hora de la anulación
 *     responses:
 *       200:
 *         description: Inventario anulado correctamente
 *       400:
 *         description: Error de validación o datos incompletos
 *       404:
 *         description: Inventario no encontrado
 *       500:
 *         description: Error del servidor al anular el inventario
 */
router.post('/inventarioanulado', inventarioUtensilioAnuladoRules, inventariosUtensiliosController.inventarioAnuladoUtensilio);

module.exports = router;