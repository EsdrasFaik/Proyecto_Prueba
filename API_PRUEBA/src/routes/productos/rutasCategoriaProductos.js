const { Router } = require('express');
const router = Router();
const { body, query } = require('express-validator');
const categoriasController = require('../../controllers/productos/controladorCategoriaProductos');
const CategoriaProducto = require('../../models/productos/categoriaProducto');
const { uploadCategoriaProducto } = require('../../middlewares/upload');
const multer = require('multer');

// Middleware para manejar errores de carga de imágenes
const manejarErroresImagen = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ 
      error: 'Error al cargar la imagen',
      detalles: err.message 
    });
  } else if (err) {
    return res.status(400).json({ 
      error: 'Error al cargar la imagen',
      detalles: err.message 
    });
  }
  next();
};

// Reglas de validación actualizadas para query params
const categoriaValidationRules = [
  body('Categoria')
    .notEmpty().withMessage('El nombre de categoría es obligatorio')
    .isLength({ min: 3, max: 30 }).withMessage('El nombre debe tener entre 3 y 30 caracteres')
    .custom(async (value, { req }) => {
      const categoria = await CategoriaProducto.findOne({ where: { Categoria: value } });
      if (categoria && categoria.id !== parseInt(req.query?.id)) {
        throw new Error('Ya existe una categoría con este nombre');
      }
      return true;
    }),
  body('Descripcion')
    .optional()
    .isLength({ max: 50 }).withMessage('La descripción no debe exceder los 50 caracteres'),
  body('orden')
    .optional()
    .isInt({ min: 1 }).withMessage('El orden debe ser un número entero positivo'),
  body('idtipoprincipal')
    .customSanitizer(value => (value === "" || value === null) ? null : Number(value))
    .optional({ nullable: true })
    .custom((value, { req }) => {
      if (value !== null && isNaN(value)) {
        throw new Error('El ID de categoría principal debe ser un número entero');
      }
      if (value && value === parseInt(req.query?.id)) {
        throw new Error('Una categoría no puede ser padre de sí misma');
      }
      return CategoriaProducto.findByPk(value).then(categoriaPadre => {
        if (value && !categoriaPadre) {
          return Promise.reject('La categoría padre especificada no existe');
        }
      });
    })  
];

const categoriaIdValidation = [
  query('id').isInt().withMessage('El ID debe ser un número entero')
    .custom(async (value) => {
      const categoria = await CategoriaProducto.findByPk(value);
      if (!categoria) {
        throw new Error('Categoría no encontrada');
      }
      return true;
    })
];

/**
 * @swagger
 * tags:
 *   name: Categorías de Productos
 *   description: Gestión completa de categorías de productos (incluyendo jerarquías e imágenes)
 */

/**
 * @swagger
 * /categorias/listar:
 *   get:
 *     summary: Obtiene todas las categorías de productos con sus subcategorías
 *     tags: [Categorías de Productos]
 *     parameters:
 *       - in: query
 *         name: principal
 *         schema:
 *           type: boolean
 *         description: Filtro para obtener solo categorías principales
 *     responses:
 *       200:
 *         description: Lista de categorías organizadas jerárquicamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/CategoriaProducto'
 */
router.get('/listar', categoriasController.getCategorias);

/**
 * @swagger
 * /categorias/buscar:
 *   get:
 *     summary: Obtiene una categoría específica con sus subcategorías
 *     tags: [Categorías de Productos]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la categoría
 *     responses:
 *       200:
 *         description: Detalles de la categoría incluyendo subcategorías
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CategoriaProducto'
 *       404:
 *         description: Categoría no encontrada
 */
router.get('/buscar', categoriaIdValidation, categoriasController.getCategoriaById);

/**
 * @swagger
 * /categorias/guardar:
 *   post:
 *     summary: Crea una nueva categoría (con imagen opcional)
 *     tags: [Categorías de Productos]
 *     consumes:
 *       - multipart/form-data
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - Categoria
 *             properties:
 *               Categoria:
 *                 type: string
 *                 example: "Electrónicos"
 *                 description: Nombre de la categoría (3-30 caracteres)
 *               Descripcion:
 *                 type: string
 *                 example: "Dispositivos electrónicos"
 *                 description: Descripción opcional (max 50 caracteres)
 *               orden:
 *                 type: integer
 *                 example: 1
 *                 description: Orden de visualización (opcional)
 *               idtipoprincipal:
 *                 type: integer
 *                 example: null
 *                 description: ID de categoría padre si es subcategoría
 *               imagen:
 *                 type: string
 *                 format: binary
 *                 description: imagen representativa (JPEG/PNG)
 *     responses:
 *       201:
 *         description: Categoría creada con éxito
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CategoriaProducto'
 *       400:
 *         description: Error de validación
 */
router.post(
  '/guardar', 
  uploadCategoriaProducto,
  manejarErroresImagen,
  categoriaValidationRules,
  categoriasController.createCategoria
);

/**
 * @swagger
 * /categorias/editar:
 *   put:
 *     summary: Actualiza completamente una categoría
 *     tags: [Categorías de Productos]
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               Categoria:
 *                 type: string
 *               Descripcion:
 *                 type: string
 *               orden:
 *                 type: integer
 *               idtipoprincipal:
 *                 type: integer
 *               imagen:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Categoría actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CategoriaProducto'
 *       400:
 *         description: Error de validación
 *       404:
 *         description: Categoría no encontrada
 */
router.put(
  '/editar',
  uploadCategoriaProducto,
  manejarErroresImagen,
  [...categoriaIdValidation, ...categoriaValidationRules],
  categoriasController.updateCategoria
);

/**
 * @swagger
 * /categorias/eliminar:
 *   delete:
 *     summary: Elimina una categoría y su imagen asociada
 *     tags: [Categorías de Productos]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Categoría eliminada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: No se puede eliminar (tiene subcategorías)
 *       404:
 *         description: Categoría no encontrada
 */
router.delete(
  '/eliminar',
  categoriaIdValidation,
  categoriasController.deleteCategoria
);

/**
 * @swagger
 * components:
 *   schemas:
 *     CategoriaProducto:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         Categoria:
 *           type: string
 *           example: "Electrónicos"
 *         Descripcion:
 *           type: string
 *           nullable: true
 *           example: "Dispositivos electrónicos"
 *         orden:
 *           type: integer
 *           example: 1
 *         idtipoprincipal:
 *           type: integer
 *           nullable: true
 *           example: null
 *         imagen:
 *           type: string
 *           nullable: true
 *           example: "electronica.jpg"
 *         Subcategorias:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/CategoriaProducto'
 *       required:
 *         - Categoria
 */

module.exports = router;