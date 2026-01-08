const { Router } = require('express');
const router = Router();
const { body, query } = require('express-validator');
const recetasController = require('../../controllers/recetas/controladorRecetas');
const Articulo = require('../../models/recetas/articulo');
const Receta = require('../../models/recetas/receta');
const DetalleReceta = require('../../models/recetas/detalleReceta');
const db = require('../../config/database');

// Reglas de validación
const recetaIdValidation = [
  query('id')
    .notEmpty().withMessage('El ID de la receta es requerido')
    .isInt().withMessage('El ID de la receta debe ser un número entero')
    .custom(async value => {
      const receta = await Receta.findByPk(value);
      if (!receta) {
        throw new Error('La receta no existe');
      }
      return true;
    })
];

const ingredienteValidation = [
  body('ingredientes')
    .isArray({ min: 1 }).withMessage('Debe proporcionar al menos un ingrediente')
    .custom(async (ingredientes, { req }) => {
      const t = await db.transaction();
      
      try {
        // Obtener todos los IDs de artículos únicos
        const articuloIds = [...new Set(ingredientes.map(ing => ing.articuloId))];
        
        // Verificar existencia de todos los artículos en una sola consulta
        const articulosExistentes = await Articulo.findAll({
          where: { id: articuloIds },
          transaction: t
        });

        // Crear mapa de artículos existentes
        const articulosMap = new Map(articulosExistentes.map(articulo => [articulo.id, articulo]));

        // Validar cada ingrediente
        for (const [index, ing] of ingredientes.entries()) {
          if (!ing.articuloId || !ing.cantidad) {
            await t.rollback();
            throw new Error(`Ingrediente ${index}: Debe tener articuloId y cantidad`);
          }
          
          if (!articulosMap.has(ing.articuloId)) {
            await t.rollback();
            throw new Error(`Ingrediente ${index}: Artículo con ID ${ing.articuloId} no encontrado`);
          }
          
          if (isNaN(ing.cantidad) || ing.cantidad <= 0) {
            await t.rollback();
            throw new Error(`Ingrediente ${index}: La cantidad debe ser un número positivo`);
          }
        }
        
        await t.commit();
        return true;
      } catch (error) {
        await t.rollback();
        throw error;
      }
    })
];

const recetaValidationRules = [
  body('nombre')
    .notEmpty().withMessage('El nombre de la receta es requerido')
    .isLength({ min: 3, max: 100 }).withMessage('El nombre debe tener entre 3 y 100 caracteres'),
  body('tipo')
    .notEmpty().withMessage('El tipo de receta es requerido')
    .isIn(['FINAL', 'SUBRECETA']).withMessage('El tipo debe ser FINAL o SUBRECETA'),
  body('cantidad')
    .notEmpty().withMessage('La cantidad es requerida')
    .isDecimal().withMessage('La cantidad debe ser un número decimal')
    .custom(value => value > 0).withMessage('La cantidad debe ser mayor que cero'),
  body('unidadMedidaId')
    .notEmpty().withMessage('La unidad de medida es requerida')
    .isInt().withMessage('El ID de unidad de medida debe ser un número entero'),
  ...ingredienteValidation
];

/**
 * @swagger
 * tags:
 *   name: Recetas
 *   description: Gestión de recetas y subrecetas
 */

/**
 * @swagger
 * /recetas/buscar:
 *   get:
 *     summary: Obtiene una receta por su ID
 *     tags: [Recetas]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la receta a obtener
 *     responses:
 *       200:
 *         description: Detalles de la receta
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RecetaCompleta'
 *       400:
 *         description: Error de validación
 *       404:
 *         description: Receta no encontrada
 *       500:
 *         description: Error del servidor
 */
router.get('/buscar', recetaIdValidation, recetasController.getRecetaById);

/**
 * @swagger
 * /recetas/listar:
 *   get:
 *     summary: Obtiene una receta por su ID
 *     tags: [Recetas]
 *     responses:
 *       200:
 *         description: Detalles de la receta
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RecetaCompleta'
 *       400:
 *         description: Error de validación
 *       404:
 *         description: Receta no encontrada
 *       500:
 *         description: Error del servidor
 */
router.get('/listar', recetaIdValidation, recetasController.getRecetas);

/**
 * @swagger
 * /recetas/guardar:
 *   post:
 *     summary: Crea una nueva receta
 *     tags: [Recetas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - tipo
 *               - cantidad
 *               - unidadMedidaId
 *               - ingredientes
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "Pizza Margarita"
 *               tipo:
 *                 type: string
 *                 enum: ["FINAL", "SUBRECETA"]
 *                 example: "FINAL"
 *               instrucciones:
 *                 type: string
 *                 example: "Mezclar todos los ingredientes..."
 *               cantidad:
 *                 type: number
 *                 format: float
 *                 example: 1.0
 *               unidadMedidaId:
 *                 type: integer
 *                 example: 1
 *               ingredientes:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - articuloId
 *                     - cantidad
 *                   properties:
 *                     articuloId:
 *                       type: integer
 *                       example: 5
 *                     cantidad:
 *                       type: number
 *                       format: float
 *                       example: 0.5
 *     responses:
 *       201:
 *         description: Receta creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RecetaCompleta'
 *       400:
 *         description: Error de validación
 *       500:
 *         description: Error del servidor
 */
router.post('/guardar', recetaValidationRules, recetasController.createReceta);

/**
 * @swagger
 * /recetas/editar:
 *   put:
 *     summary: Actualiza una receta existente
 *     tags: [Recetas]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la receta a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - tipo
 *               - cantidad
 *               - unidadMedidaId
 *               - ingredientes
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "Pizza Margarita Especial"
 *               tipo:
 *                 type: string
 *                 enum: ["FINAL", "SUBRECETA"]
 *                 example: "FINAL"
 *               instrucciones:
 *                 type: string
 *                 example: "Mezclar cuidadosamente..."
 *               cantidad:
 *                 type: number
 *                 format: float
 *                 example: 1.0
 *               unidadMedidaId:
 *                 type: integer
 *                 example: 1
 *               ingredientes:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - articuloId
 *                     - cantidad
 *                   properties:
 *                     articuloId:
 *                       type: integer
 *                       example: 5
 *                     cantidad:
 *                       type: number
 *                       format: float
 *                       example: 0.6
 *     responses:
 *       200:
 *         description: Receta actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RecetaCompleta'
 *       400:
 *         description: Error de validación
 *       404:
 *         description: Receta no encontrada
 *       500:
 *         description: Error del servidor
 */
router.put('/editar', [...recetaIdValidation, ...recetaValidationRules], recetasController.updateReceta);

/**
 * @swagger
 * /recetas/eliminar:
 *   delete:
 *     summary: Elimina una receta
 *     tags: [Recetas]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la receta a eliminar
 *     responses:
 *       200:
 *         description: Receta eliminada correctamente
 *       400:
 *         description: Error de validación
 *       404:
 *         description: Receta no encontrada
 *       500:
 *         description: Error del servidor
 */
router.delete('/eliminar', recetaIdValidation, recetasController.deleteReceta);

/**
 * @swagger
 * components:
 *   schemas:
 *     RecetaCompleta:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         nombre:
 *           type: string
 *           example: "Pizza Margarita"
 *         tipo:
 *           type: string
 *           enum: ["FINAL", "SUBRECETA"]
 *           example: "FINAL"
 *         instrucciones:
 *           type: string
 *           example: "Mezclar todos los ingredientes..."
 *         cantidad:
 *           type: number
 *           format: float
 *           example: 1.0
 *         unidadMedidaId:
 *           type: integer
 *           example: 1
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         DetalleRecetas:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/DetalleReceta'
 *         UnidadMedida:
 *           $ref: '#/components/schemas/UnidadMedida'
 * 
 *     DetalleReceta:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         recetaId:
 *           type: integer
 *           example: 1
 *         ArticuloId:
 *           type: integer
 *           example: 5
 *         cantidad:
 *           type: number
 *           format: float
 *           example: 0.5
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         Articulo:
 *           $ref: '#/components/schemas/Articulo'
 * 
 *     Articulo:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 5
 *         nombre:
 *           type: string
 *           example: "Harina especial"
 *         costo:
 *           type: number
 *           format: float
 *           example: 15.75
 *         tipo:
 *           type: string
 *           enum: ["Comprado", "Elaborado"]
 *           example: "Comprado"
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
 */

module.exports = router;