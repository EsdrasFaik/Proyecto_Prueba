const { Router } = require('express');
const router = Router();
const { body, query } = require('express-validator');
const utensiliosController = require('../../controllers/utensilios/controladorUtensilios');
const Utensilio = require('../../models/utensilios/utensilio');
const db = require('../../config/database');

// Reglas de validación
const utensilioIdValidation = [
  query('id')
    .notEmpty().withMessage('El ID del utensilio es requerido')
    .isInt().withMessage('El ID del utensilio debe ser un número entero')
    .custom(async value => {
      const utensilio = await Utensilio.findByPk(value);
      if (!utensilio) {
        throw new Error('El utensilio no existe');
      }
      return true;
    })
];

const utensilioValidationRules = [
  body('nombre')
    .notEmpty().withMessage('El nombre del utensilio es obligatorio')
    .isLength({ min: 3, max: 100 }).withMessage('El nombre debe tener entre 3 y 100 caracteres')
    .custom(async (value, { req }) => {
      const utensilio = await Utensilio.findOne({ where: { nombre: value } });
      if (utensilio && utensilio.id !== parseInt(req.query?.id)) {
        throw new Error('Este nombre de utensilio ya está registrado');
      }
      return true;
    }),
  body('descripcion')
    .optional()
    .isLength({ max: 255 }).withMessage('La descripción no puede exceder los 255 caracteres'),
  body('existencia')
    .notEmpty().withMessage('La existencia es obligatoria')
    .isInt({ min: 1 }).withMessage('La existencia debe ser un número entero positivo'),
  body('costoUnitario')
    .notEmpty().withMessage('El costo unitario es obligatorio')
    .isDecimal().withMessage('El costo debe ser un número decimal')
    .custom(value => value >= 0).withMessage('El costo no puede ser negativo'),
  body('estado')
    .optional()
    .isIn(['Activo', 'Inactivo']).withMessage('El estado debe ser Activo o Inactivo')
];

/**
 * @swagger
 * tags:
 *   name: Utensilios
 *   description: Gestión de utensilios de cocina
 */

/**
 * @swagger
 * /utensilios/listar:
 *   get:
 *     summary: Obtiene todos los utensilios
 *     tags: [Utensilios]
 *     responses:
 *       200:
 *         description: Lista de utensilios
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Utensilio'
 *       500:
 *         description: Error del servidor
 */
router.get('/listar', utensiliosController.getUtensilios);

/**
 * @swagger
 * /utensilios/buscar:
 *   get:
 *     summary: Obtiene un utensilio por su ID
 *     tags: [Utensilios]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del utensilio a buscar
 *     responses:
 *       200:
 *         description: Detalles del utensilio
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Utensilio'
 *       400:
 *         description: ID no proporcionado
 *       404:
 *         description: Utensilio no encontrado
 *       500:
 *         description: Error del servidor
 */
router.get('/buscar', utensilioIdValidation, utensiliosController.getUtensilioById);

/**
 * @swagger
 * /utensilios/guardar:
 *   post:
 *     summary: Crea un nuevo utensilio
 *     tags: [Utensilios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - existencia
 *               - costoUnitario
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "Cuchillo de chef"
 *               descripcion:
 *                 type: string
 *                 example: "Cuchillo profesional de acero inoxidable"
 *               existencia:
 *                 type: integer
 *                 example: 5
 *               costoUnitario:
 *                 type: number
 *                 format: float
 *                 example: 45.99
 *               estado:
 *                 type: string
 *                 enum: ["Activo", "Inactivo"]
 *                 example: "Activo"
 *     responses:
 *       201:
 *         description: Utensilio creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Utensilio'
 *       400:
 *         description: Error de validación
 *       409:
 *         description: El nombre del utensilio ya existe
 *       500:
 *         description: Error del servidor
 */
router.post('/guardar', utensilioValidationRules, utensiliosController.createUtensilio);

/**
 * @swagger
 * /utensilios/editar:
 *   put:
 *     summary: Actualiza un utensilio existente
 *     tags: [Utensilios]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del utensilio a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "Cuchillo de chef profesional"
 *               descripcion:
 *                 type: string
 *                 example: "Cuchillo profesional de acero inoxidable grado premium"
 *               existencia:
 *                 type: integer
 *                 example: 8
 *               costoUnitario:
 *                 type: number
 *                 format: float
 *                 example: 59.99
 *               estado:
 *                 type: string
 *                 enum: ["Activo", "Inactivo"]
 *                 example: "Activo"
 *     responses:
 *       200:
 *         description: Utensilio actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Utensilio'
 *       400:
 *         description: Error de validación
 *       404:
 *         description: Utensilio no encontrado
 *       409:
 *         description: El nombre del utensilio ya está en uso
 *       500:
 *         description: Error del servidor
 */
router.put('/editar', [...utensilioIdValidation, ...utensilioValidationRules], utensiliosController.updateUtensilio);

/**
 * @swagger
 * /utensilios/eliminar:
 *   delete:
 *     summary: Elimina un utensilio
 *     tags: [Utensilios]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del utensilio a eliminar
 *     responses:
 *       200:
 *         description: Utensilio eliminado correctamente
 *       400:
 *         description: ID no proporcionado
 *       404:
 *         description: Utensilio no encontrado
 *       409:
 *         description: No se puede eliminar porque está en uso
 *       500:
 *         description: Error del servidor
 */
router.delete('/eliminar', utensilioIdValidation, utensiliosController.deleteUtensilio);

/**
 * @swagger
 * components:
 *   schemas:
 *     Utensilio:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         nombre:
 *           type: string
 *           example: "Cuchillo de chef"
 *         descripcion:
 *           type: string
 *           example: "Cuchillo profesional de acero inoxidable"
 *         existencia:
 *           type: integer
 *           example: 5
 *         costoUnitario:
 *           type: number
 *           format: float
 *           example: 45.99
 *         estado:
 *           type: string
 *           example: "Activo"
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

module.exports = router;