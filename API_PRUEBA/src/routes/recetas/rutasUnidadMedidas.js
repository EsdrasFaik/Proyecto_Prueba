const { Router } = require('express');
const router = Router();
const { body, query } = require('express-validator');
const unidadMedidaController = require('../../controllers/recetas/controladorUnidadMedida');
const UnidadMedida = require('../../models/recetas/unidadMedida');
const db = require('../../config/database');

// Reglas de validación
const unidadIdValidation = [
  query('id')
    .notEmpty().withMessage('El ID de la unidad es requerido')
    .isInt().withMessage('El ID debe ser un número entero')
    .custom(async value => {
      const unidad = await UnidadMedida.findByPk(value);
      if (!unidad) {
        throw new Error('La unidad de medida no existe');
      }
      return true;
    })
];

const unidadValidationRules = [
  body('nombre')
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ min: 2, max: 50 }).withMessage('El nombre debe tener entre 2 y 50 caracteres')
    .custom(async (value, { req }) => {
      const unidad = await UnidadMedida.findOne({ where: { nombre: value } });
      if (unidad && unidad.id !== parseInt(req.query?.id)) {
        throw new Error('Esta unidad de medida ya está registrada');
      }
      return true;
    }),
  body('abreviatura')
    .notEmpty().withMessage('La abreviatura es obligatoria')
    .isLength({ min: 1, max: 10 }).withMessage('La abreviatura debe tener entre 1 y 10 caracteres')
];

/**
 * @swagger
 * tags:
 *   name: UnidadesMedida
 *   description: Gestión de unidades de medida
 */

/**
 * @swagger
 * /unidades/listar:
 *   get:
 *     summary: Obtiene todas las unidades de medida
 *     tags: [UnidadesMedida]
 *     responses:
 *       200:
 *         description: Lista de unidades de medida
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/UnidadMedida'
 *       500:
 *         description: Error del servidor
 */
router.get('/listar', unidadMedidaController.getUnidades);

/**
 * @swagger
 * /unidades/buscar:
 *   get:
 *     summary: Obtiene una unidad de medida por ID
 *     tags: [UnidadesMedida]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la unidad de medida
 *     responses:
 *       200:
 *         description: Unidad de medida encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UnidadMedida'
 *       400:
 *         description: ID no proporcionado
 *       404:
 *         description: Unidad no encontrada
 *       500:
 *         description: Error del servidor
 */
router.get('/buscar', unidadIdValidation, unidadMedidaController.getUnidadById);

/**
 * @swagger
 * /unidades/guardar:
 *   post:
 *     summary: Crea una nueva unidad de medida
 *     tags: [UnidadesMedida]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - abreviatura
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "Kilogramo"
 *               abreviatura:
 *                 type: string
 *                 example: "kg"
 *     responses:
 *       201:
 *         description: Unidad creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UnidadMedida'
 *       400:
 *         description: Error de validación
 *       409:
 *         description: La unidad ya existe
 *       500:
 *         description: Error del servidor
 */
router.post('/guardar', unidadValidationRules, unidadMedidaController.createUnidad);

/**
 * @swagger
 * /unidades/editar:
 *   put:
 *     summary: Actualiza una unidad de medida
 *     tags: [UnidadesMedida]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la unidad a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "Kilogramo"
 *               abreviatura:
 *                 type: string
 *                 example: "kg"
 *     responses:
 *       200:
 *         description: Unidad actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UnidadMedida'
 *       400:
 *         description: Error de validación
 *       404:
 *         description: Unidad no encontrada
 *       409:
 *         description: La unidad ya existe
 *       500:
 *         description: Error del servidor
 */
router.put('/editar', [...unidadIdValidation, ...unidadValidationRules], unidadMedidaController.updateUnidad);

/**
 * @swagger
 * /unidades/eliminar:
 *   delete:
 *     summary: Elimina una unidad de medida
 *     tags: [UnidadesMedida]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la unidad a eliminar
 *     responses:
 *       200:
 *         description: Unidad eliminada exitosamente
 *       400:
 *         description: Error de validación
 *       404:
 *         description: Unidad no encontrada
 *       409:
 *         description: No se puede eliminar porque está en uso
 *       500:
 *         description: Error del servidor
 */
router.delete('/eliminar', unidadIdValidation, unidadMedidaController.deleteUnidad);

/**
 * @swagger
 * components:
 *   schemas:
 *     UnidadMedida:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         nombre:
 *           type: string
 *           example: "Kilogramo"
 *         abreviatura:
 *           type: string
 *           example: "kg"
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

module.exports = router;