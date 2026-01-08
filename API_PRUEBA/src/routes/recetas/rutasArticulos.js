const { Router } = require('express');
const router = Router();
const { body, query } = require('express-validator');
const articulosController = require('../../controllers/recetas/controladorArticulos');
const Articulo = require('../../models/recetas/articulo');
const UnidadMedida = require('../../models/recetas/unidadMedida');
const db = require('../../config/database');

// Reglas de validación
const articuloIdValidation = [
  query('id')
    .notEmpty().withMessage('El ID del artículo es requerido')
    .isInt().withMessage('El ID del artículo debe ser un número entero')
    .custom(async value => {
      const articulo = await Articulo.findByPk(value);
      if (!articulo) {
        throw new Error('El artículo no existe');
      }
      return true;
    })
];

const articuloValidationRules = [
  body('nombre')
    .notEmpty().withMessage('El nombre del artículo es obligatorio')
    .isLength({ min: 3, max: 100 }).withMessage('El nombre debe tener entre 3 y 100 caracteres')
    .custom(async (value, { req }) => {
      const articulo = await Articulo.findOne({ where: { nombre: value } });
      if (articulo && articulo.id !== parseInt(req.query?.id)) {
        throw new Error('Este nombre de artículo ya está registrado');
      }
      return true;
    }),
  body('costo')
    .notEmpty().withMessage('El costo es obligatorio')
    .isDecimal().withMessage('El costo debe ser un número decimal')
    .custom(value => value >= 0).withMessage('El costo no puede ser negativo'),
  body('tipo')
    .optional()
    .isIn(['Comprado', 'Elaborado']).withMessage('El tipo debe ser Comprado o Elaborado'),
  body('existencia')
    .optional()
    .isDecimal().withMessage('La existencia debe ser un número')
    .custom(value => value >= 0).withMessage('La existencia no puede ser negativa'),
  body('estado')
    .optional()
    .isIn(['Activo', 'Inactivo']).withMessage('El estado debe ser Activo o Inactivo'),
  body('UnidadMedidaId')
    .notEmpty().withMessage('La unidad de medida es obligatoria')
    .isInt().withMessage('El ID de unidad de medida debe ser un número entero')
    .custom(async value => {
      const unidad = await UnidadMedida.findByPk(value);
      if (!unidad) {
        throw new Error('La unidad de medida no existe');
      }
      return true;
    })
];

/**
 * @swagger
 * tags:
 *   name: Artículos
 *   description: Gestión de artículos para recetas
 */

/**
 * @swagger
 * /articulos/listar:
 *   get:
 *     summary: Obtiene todos los artículos
 *     tags: [Artículos]
 *     responses:
 *       200:
 *         description: Lista de artículos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ArticuloCompleto'
 *       500:
 *         description: Error del servidor
 */
router.get('/listar', articulosController.getArticulos);

/**
 * @swagger
 * /articulos/buscar:
 *   get:
 *     summary: Obtiene un artículo por su ID
 *     tags: [Artículos]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del artículo a buscar
 *     responses:
 *       200:
 *         description: Detalles del artículo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ArticuloCompleto'
 *       400:
 *         description: ID no proporcionado
 *       404:
 *         description: Artículo no encontrado
 *       500:
 *         description: Error del servidor
 */
router.get('/buscar', articuloIdValidation, articulosController.getArticuloById);

/**
 * @swagger
 * /articulos/guardar:
 *   post:
 *     summary: Crea un nuevo artículo
 *     tags: [Artículos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - costo
 *               - UnidadMedidaId
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "Harina de trigo"
 *               costo:
 *                 type: number
 *                 format: float
 *                 example: 15.50
 *               tipo:
 *                 type: string
 *                 enum: ["Comprado", "Elaborado"]
 *                 example: "Comprado"
 *               existencia:
 *                 type: number
 *                 format: float
 *                 example: 10.5
 *               estado:
 *                 type: string
 *                 enum: ["Activo", "Inactivo"]
 *                 example: "Activo"
 *               UnidadMedidaId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Artículo creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ArticuloCompleto'
 *       400:
 *         description: Error de validación
 *       409:
 *         description: El nombre del artículo ya existe
 *       500:
 *         description: Error del servidor
 */
router.post('/guardar', articuloValidationRules, articulosController.createArticulo);

/**
 * @swagger
 * /articulos/editar:
 *   put:
 *     summary: Actualiza un artículo existente
 *     tags: [Artículos]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del artículo a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "Harina de trigo especial"
 *               costo:
 *                 type: number
 *                 format: float
 *                 example: 17.75
 *               tipo:
 *                 type: string
 *                 enum: ["Comprado", "Elaborado"]
 *                 example: "Comprado"
 *               existencia:
 *                 type: number
 *                 format: float
 *                 example: 8.0
 *               estado:
 *                 type: string
 *                 enum: ["Activo", "Inactivo"]
 *                 example: "Activo"
 *               UnidadMedidaId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       200:
 *         description: Artículo actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ArticuloCompleto'
 *       400:
 *         description: Error de validación
 *       404:
 *         description: Artículo no encontrado
 *       409:
 *         description: El nombre del artículo ya está en uso
 *       500:
 *         description: Error del servidor
 */
router.put('/editar', [...articuloIdValidation, ...articuloValidationRules], articulosController.updateArticulo);

/**
 * @swagger
 * /articulos/eliminar:
 *   delete:
 *     summary: Elimina un artículo
 *     tags: [Artículos]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del artículo a eliminar
 *     responses:
 *       200:
 *         description: Artículo eliminado correctamente
 *       400:
 *         description: ID no proporcionado
 *       404:
 *         description: Artículo no encontrado
 *       409:
 *         description: No se puede eliminar porque está en uso
 *       500:
 *         description: Error del servidor
 */
router.delete('/eliminar', articuloIdValidation, articulosController.deleteArticulo);

/**
 * @swagger
 * components:
 *   schemas:
 *     ArticuloCompleto:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         nombre:
 *           type: string
 *           example: "Harina de trigo"
 *         costo:
 *           type: number
 *           format: float
 *           example: 15.50
 *         tipo:
 *           type: string
 *           enum: ["Comprado", "Elaborado"]
 *           example: "Comprado"
 *         existencia:
 *           type: number
 *           format: float
 *           example: 10.5
 *         estado:
 *           type: string
 *           example: "Activo"
 *         UnidadMedidaId:
 *           type: integer
 *           example: 1
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         UnidadMedida:
 *           $ref: '#/components/schemas/UnidadMedida'
 * 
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