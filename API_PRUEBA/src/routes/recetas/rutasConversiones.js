const { Router } = require('express');
const router = Router();
const { body, query } = require('express-validator');
const conversionController = require('../../controllers/recetas/controladorConversiones');
const Conversion = require('../../models/recetas/conversion');
const UnidadMedida = require('../../models/recetas/unidadMedida');

// Validaciones
const conversionValidationRules = [
  body('unidadOrigenId')
    .notEmpty().withMessage('La unidad de origen es requerida')
    .isInt().withMessage('Debe ser un ID válido')
    .custom(async value => {
      const unidad = await UnidadMedida.findByPk(value);
      if (!unidad) throw new Error('Unidad de origen no encontrada');
      return true;
    }),

  body('unidadDestinoId')
    .notEmpty().withMessage('La unidad de destino es requerida')
    .isInt().withMessage('Debe ser un ID válido')
    .custom(async value => {
      const unidad = await UnidadMedida.findByPk(value);
      if (!unidad) throw new Error('Unidad de destino no encontrada');
      return true;
    })
    .custom((value, { req }) => {
      if (value === req.body.unidadOrigenId) {
        throw new Error('Las unidades no pueden ser iguales');
      }
      return true;
    }),

  body('factor')
    .notEmpty().withMessage('El factor es requerido')
    .isFloat({ gt: 0 }).withMessage('Debe ser un número mayor a 0')
];

const conversionIdValidation = [
  query('id')
    .isInt().withMessage('ID inválido')
    .custom(async value => {
      const conversion = await Conversion.findByPk(value);
      if (!conversion) throw new Error('Conversión no encontrada');
      return true;
    })
];

/**
 * @swagger
 * tags:
 *   name: Conversiones
 *   description: Gestión de conversiones entre unidades de medida
 */

/**
 * @swagger
 * /conversiones/listar:
 *   get:
 *     summary: Obtiene todas las conversiones disponibles
 *     tags: [Conversiones]
 *     responses:
 *       200:
 *         description: Lista de conversiones
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Conversion'
 */
router.get('/listar', conversionController.getConversiones);

/**
 * @swagger
 * /conversiones/buscar:
 *   get:
 *     summary: Obtiene una conversión específica por ID
 *     tags: [Conversiones]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la conversión
 *     responses:
 *       200:
 *         description: Detalles de la conversión
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Conversion'
 *       404:
 *         description: Conversión no encontrada
 */
router.get('/buscar', conversionIdValidation, conversionController.getConversionById);

/**
 * @swagger
 * /conversiones/guardar:
 *   post:
 *     summary: Crea una nueva conversión entre unidades
 *     tags: [Conversiones]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ConversionInput'
 *     responses:
 *       201:
 *         description: Conversión creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Conversion'
 *       400:
 *         description: Error de validación
 *       409:
 *         description: Conflicto (conversión ya existe)
 */
router.post('/guardar', conversionValidationRules, conversionController.createConversion);

/**
 * @swagger
 * /conversiones/editar:
 *   put:
 *     summary: Actualiza el factor de una conversión existente
 *     tags: [Conversiones]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la conversión
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               factor:
 *                 type: number
 *                 example: 2.5
 *             required:
 *               - factor
 *     responses:
 *       200:
 *         description: Conversión actualizada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Conversion'
 *       400:
 *         description: Error de validación
 *       404:
 *         description: Conversión no encontrada
 */
router.put(
  '/editar',
  [...conversionIdValidation, body('factor').isFloat({ gt: 0 }).withMessage('El factor debe ser mayor que 0')],
  conversionController.updateConversion
);

/**
 * @swagger
 * /conversiones/eliminar:
 *   delete:
 *     summary: Elimina una conversión existente
 *     tags: [Conversiones]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la conversión
 *     responses:
 *       200:
 *         description: Conversión eliminada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       404:
 *         description: Conversión no encontrada
 */
router.delete('/eliminar', conversionIdValidation, conversionController.deleteConversion);

/**
 * @swagger
 * components:
 *   schemas:
 *     Conversion:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         unidadOrigenId:
 *           type: integer
 *         unidadDestinoId:
 *           type: integer
 *         factor:
 *           type: number
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         unidadOrigen:
 *           $ref: '#/components/schemas/UnidadMedida'
 *         unidadDestino:
 *           $ref: '#/components/schemas/UnidadMedida'
 *       required:
 *         - unidadOrigenId
 *         - unidadDestinoId
 *         - factor
 * 
 *     ConversionInput:
 *       type: object
 *       properties:
 *         unidadOrigenId:
 *           type: integer
 *           example: 1
 *         unidadDestinoId:
 *           type: integer
 *           example: 2
 *         factor:
 *           type: number
 *           example: 1000
 *       required:
 *         - unidadOrigenId
 *         - unidadDestinoId
 *         - factor
 * 
 *     UnidadMedida:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         nombre:
 *           type: string
 *         abreviatura:
 *           type: string
 *         tipo:
 *           type: string
 *         sistema:
 *           type: string
 */

module.exports = router;