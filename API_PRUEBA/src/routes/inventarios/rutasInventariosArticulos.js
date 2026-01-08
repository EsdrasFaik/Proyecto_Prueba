const express = require('express');
const { body, query } = require('express-validator');
const router = express.Router();
const inventariosController = require('../../controllers/inventarios/controladorInventarioArticulo');
const Articulo = require('../../models/recetas/articulo');
const Inventario = require('../../models/inventarios/inventarioFisicoArticulo');
const InventarioDetalle = require('../../models/inventarios/inventarioDetalleArticulo');
const InventarioAnulado = require('../../models/inventarios/InventarioAnuladoArticulo');
const Empleado = require('../../models/empleados/empleado');

const inventarioArticuloValidationRules = [
    body('fecha')
        .notEmpty().withMessage('La fecha es obligatoria')
        .isISO8601().withMessage('La fecha debe tener un formato válido (ISO 8601)'),
    body('estado')
        .optional()
        .isIn(['Activo', 'Anulada']).withMessage('El estado debe ser "Activo" o "Anulada"'),

    // CORRECCIÓN: Cambiado a isDecimal
    body('detalles.*.existenciaSistema')
        .optional()
        .isDecimal({ decimal_digits: '0,2' }).withMessage('La existencia del sistema debe ser un número decimal'),
    body('detalles.*.existenciaActual')
        .optional()
        .isDecimal({ decimal_digits: '0,2' }).withMessage('La existencia actual debe ser un número decimal'),

    body('detalles.*.balance')
        .notEmpty().withMessage('El balance es obligatorio')
        .isDecimal({ decimal_digits: '0,2' }).withMessage('El balance debe ser un número decimal con hasta dos decimales'),
    body('detalles.*.costo')
        .notEmpty().withMessage('El costo es obligatorio')
        .isDecimal({ decimal_digits: '0,2' }).withMessage('El costo debe ser un número decimal con hasta dos decimales'),
    body('detalles.*.cierre')
        .notEmpty().withMessage('El cierre es obligatorio')
        .isDecimal({ decimal_digits: '0,2' }).withMessage('El cierre debe ser un número decimal con hasta dos decimales'),
    body('detalles.*.articuloId')
        .notEmpty().withMessage('El ID del artículo es obligatorio')
        .isInt({ min: 1 }).withMessage('El ID del artículo debe ser un número entero positivo')
        .custom(async (value) => {
            if (value) {
                const buscarArticulo = await Articulo.findOne({ where: { id: value } });
                if (!buscarArticulo) {
                    throw new Error('El articuloId no existe');
                }
            }
        }),
];

const inventarioArticuloAnuladoRules = [
    body('inventarioId')
        .notEmpty().withMessage('El ID del inventario es obligatorio')
        .isInt().withMessage('El ID debe ser un número entero')
        .custom(async (value) => {
            const buscarInventario = await Inventario.findByPk(value);
            if (!buscarInventario) {
                throw new Error('Inventario no encontrado');
            }
        }),
    body('empleadoId')
        .notEmpty().withMessage('El ID del empleado es obligatorio')
        .isInt().withMessage('El ID debe ser un número entero')
        .custom(async (value) => {
            const buscarUsuario = await Empleado.findByPk(value);
            if (!buscarUsuario) {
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
 *   name: Inventarios Artículos
 *   description: Operaciones para crear inventarios físicos de artículos
 */

/**
 * @swagger
 * /inventariosArticulos/listar:
 *   get:
 *     summary: Obtiene la lista de inventarios de artículos
 *     tags: [Inventarios Artículos]
 *     responses:
 *       200:
 *         description: Lista de inventarios de artículos obtenida con éxito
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
 *                   detalleInventario:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           description: ID del detalle de inventario
 *                         existenciaSistema:
 *                           type: integer
 *                           description: Cantidad del artículo en el sistema
 *                         existenciaActual:
 *                           type: integer
 *                           description: Cantidad del artículo en el área física
 *                         balance:
 *                           type: number
 *                           format: decimal
 *                           description: Balance del artículo
 *                         costo:
 *                           type: number
 *                           format: decimal
 *                           description: Costo del artículo
 *                         cierre:
 *                           type: number
 *                           format: decimal
 *                           description: Cierre del artículo
 *                         articulo:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: integer
 *                               description: ID del artículo
 *                             nombre:
 *                               type: string
 *                               description: Nombre del artículo
 *                   anulaciones:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           description: ID de la anulación
 *                         fechaHora:
 *                           type: string
 *                           format: date-time
 *                           description: Fecha y hora de la anulación
 *                         descripcion:
 *                           type: string
 *                           description: Motivo de la anulación
 *                         empleado:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: integer
 *                               description: ID del empleado
 *                             nombre:
 *                               type: string
 *                               description: Nombre del empleado
 */
router.get('/listar', inventariosController.getInventariosArticulo);

/**
 * @swagger
 * /inventariosArticulos/crear:
 *   post:
 *     summary: Crea registros de inventario físico para artículos
 *     tags: [Inventarios Artículos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fecha
 *               - detalles
 *             properties:
 *               fecha:
 *                 type: string
 *                 format: date
 *               estado:
 *                 type: string
 *                 enum: [Activo, Anulada]
 *               detalles:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - articuloId
 *                     - existenciaSistema
 *                     - existenciaActual
 *                     - balance
 *                     - costo
 *                     - cierre
 *                   properties:
 *                     articuloId:
 *                       type: integer
 *                     existenciaSistema:
 *                       type: integer
 *                     existenciaActual:
 *                       type: integer
 *                     balance:
 *                       type: number
 *                       format: float
 *                     costo:
 *                       type: number
 *                       format: float
 *                     cierre:
 *                       type: number
 *                       format: float
 *     responses:
 *       201:
 *         description: Inventario de artículos creado correctamente
 *       400:
 *         description: Error de validación o datos incompletos
 *       500:
 *         description: Error del servidor al guardar el inventario
 */
router.post('/guardar', inventarioArticuloValidationRules, inventariosController.createInventarioArticulo);

/**
 * @swagger
 * /inventariosArticulos/anular:
 *   post:
 *     summary: Anular un inventario de artículos
 *     description: Permite registrar la anulación de un inventario de artículos
 *     tags: [Inventarios Artículos]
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
 *                 description: ID del empleado que anula el inventario
 *               descripcion:
 *                 type: string
 *                 description: Motivo de la anulación
 *     responses:
 *       200:
 *         description: Inventario de artículos anulado correctamente
 *       400:
 *         description: Error en la solicitud (datos faltantes o incorrectos)
 *       404:
 *         description: Inventario no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.post('/inventarioanulado', inventarioArticuloAnuladoRules, inventariosController.inventarioAnuladoArticulo);

module.exports = router;