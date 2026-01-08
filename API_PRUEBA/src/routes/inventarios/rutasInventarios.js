const express = require('express');
const { body, query } = require('express-validator');
const router = express.Router();
const inventariosController = require('../../controllers/inventarios/controladorInventario');
const Producto = require('../../models/productos/producto');
const Inventario = require('../../models/inventarios/inventarioFisico');
const InventarioDetalle = require('../../models/inventarios/inventarioDetalle');
const InventarioAnulado = ('../../models/inventarios/inventarioAnulado');
const Empleado = require('../../models/empleados/empleado');

const inventarioValidationRules = [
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
        .notEmpty().withMessage('El precio es obligatorio')
        .isDecimal({ decimal_digits: '0,2' }).withMessage('El precio debe ser un número decimal con hasta dos decimales'),
    body('detalles.*.costo')
        .notEmpty().withMessage('El costo es obligatorio')
        .isDecimal({ decimal_digits: '0,2' }).withMessage('El costo debe ser un número decimal con hasta dos decimales'),
    body('detalles.*.cierre')
        .notEmpty().withMessage('El costo es obligatorio')
        .isDecimal({ decimal_digits: '0,2' }).withMessage('El costo debe ser un número decimal con hasta dos decimales'),
    body('detalles.*.productoId')
        .notEmpty().withMessage('El ID del servicio es obligatorio')
        .isInt({ min: 1 }).withMessage('El ID del servicio debe ser un número entero positivo')
        .custom(async (value) => {
            if (value) {
                const buscarProducto = await Producto.findOne({ where: { id: value } });
                if (!buscarProducto) {
                    throw new Error('El productoId no existe');
                }
            }
        }),
];

const inventarioIdValidation = [
    query('id').isInt().withMessage('El ID debe ser un número entero')
        .custom(async (value) => {
            if (value) {
                const buscarInventario = await Inventario.findByPk(value);
                if (!buscarInventario) {
                    throw new Error('Pedido no encontrado');
                }
            }
        }),
];

const inventarioAnuladoRules = [
    body('inventarioId')
        .notEmpty().withMessage('El ID del inventario es obligatorio')
        .isInt().withMessage('El ID debe ser un número entero')
        .custom(async (value) => {
            const buscarInventario = await Inventario.findByPk(value);
            if (!buscarInventario) {
                throw new Error('Inventario no encontrada');
            }
        }),
    body('fechaHora')
        .notEmpty().withMessage('La fecha y hora es obligatoria')
        .isISO8601().withMessage('La fecha y hora debe estar en formato ISO8601'),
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
 *   name: Inventarios
 *   description: Operaciones para crear inventarios fisicos con su respectivo productos.
 */

/**
 * @swagger
 * /inventarios/listar:
 *   get:
 *     summary: Obtiene la lista de inventarios
 *     tags: [Inventarios]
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
 *                     description: ID de la pedido
 *                   fecha:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha y hora de la pedido
 *                   estado:
 *                     type: string
 *                     description: Estado de la cita ("Activo", "Cancelada")
 *                   detalleInventario:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           description: ID del detalle de pedido
 *                         existenciaSistema:
 *                           type: integer
 *                           description: Cantidad del producto en el sistema
 *                         existenciaActual:
 *                           type: integer
 *                           description: Cantidad del producto en la area fisica
 *                         balance:
 *                           type: number
 *                           format: decimal
 *                           description: Balance del producto
 *                         costo:
 *                           type: number
 *                           format: decimal
 *                           description: Costo del producto
 *                         cierre:
 *                           type: number
 *                           format: decimal
 *                           description: Cierre del producto
 *                         producto:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: integer
 *                               description: ID del producto
 *                             nombre:
 *                               type: string
 *                               description: Nombre del producto
 */
router.get('/listar', inventariosController.getInventarios);

/**
 * @swagger
 * /inventarios/crear:
 *   post:
 *     summary: Crea registros de inventario físico para varios productos
 *     tags: [Inventarios]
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
 *               estado:
 *                 type: string
 *                 enum: [Activo, Anulada]
 *               detalles:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - productoId
 *                     - existenciaSistema
 *                     - existenciaActual
 *                     - balance
 *                     - costo
 *                     - cierre
 *                   properties:
 *                     productoId:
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
 *         description: Inventario creado correctamente
 *       400:
 *         description: Error de validación o datos incompletos
 *       500:
 *         description: Error del servidor al guardar el inventario
 */
router.post('/guardar', inventarioValidationRules, inventariosController.createInventario);
/**
 * @swagger
 * /inventarios/inventarioanulado:
 *   post:
 *     summary: Anular un inventario o actualizar la anulación existente
 *     description: Permite registrar o actualizar la anulación del inventarios
 *     tags:
 *       - Inventarios
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ventaId
 *               - empleadoId
 *               - descripcion
 *             properties:
 *               ventaId:
 *                 type: integer
 *                 description: ID de la venta a anular.
 *               empleadoId:
 *                 type: integer
 *                 description: ID del usuario que anula la venta.
 *               descripcion:
 *                 type: string
 *                 description: Motivo de la anulación.
 *     responses:
 *       200:
 *         description: Venta anulada actualizada correctamente.
 *       400:
 *         description: Error en la solicitud (datos faltantes o incorrectos).
 *       500:
 *         description: Error interno del servidor.
 */
router.post("/inventarioanulado", inventarioAnuladoRules, inventariosController.inventarioAnulado);
module.exports = router;