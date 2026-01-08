const { Router } = require('express');
const router = Router();
const { body, query } = require('express-validator');
const zonasController = require('../../controllers/zonas/controladorZonas');
const Zona = require('../../models/zonas/zona');
const { uploadZona } = require('../../middlewares/upload');

// Middleware para manejar errores de carga de imágenes
const manejarErroresImagen = (err, req, res, next) => {
    if (err) {
      return res.status(400).json({ 
        error: 'Error al cargar la imagen',
        detalles: err.message 
      });
    }
    next();
};

// Reglas de validación actualizadas para query params
const zonaValidationRules = [
  body('nombre')
    .notEmpty().withMessage('El nombre de la zona es obligatorio')
    .isLength({ min: 3, max: 30 }).withMessage('El nombre debe tener entre 3 y 30 caracteres')
    .custom(async (value, { req }) => {
      const zona = await Zona.findOne({ where: { nombre: value } });
      if (zona && zona.id !== parseInt(req.query?.id)) {
        throw new Error('Ya existe una zona con este nombre');
      }
      return true;
    }),
  body('descripcion')
    .optional()
    .isLength({ max: 100 }).withMessage('La descripción no debe exceder los 100 caracteres'),
  body('estado')
    .optional()
    .isIn(['habilitada', 'deshabilitada', 'mantenimiento']).withMessage('Estado no válido'),
  body('capacidad_maxima')
    .optional()
    .isInt({ min: 1 }).withMessage('La capacidad máxima debe ser un número entero positivo'),
  body('orden_visualizacion')
    .optional()
    .isInt({ min: 1 }).withMessage('El orden de visualización debe ser un número entero positivo')
];

const zonaIdValidation = [
  query('id').isInt().withMessage('El ID debe ser un número entero')
    .custom(async (value) => {
      const zona = await Zona.findByPk(value);
      if (!zona) {
        throw new Error('Zona no encontrada');
      }
      return true;
    })
];

/**
 * @swagger
 * tags:
 *   name: Zonas del Establecimiento
 *   description: Gestión completa de zonas del establecimiento (incluyendo imágenes)
 */

/**
 * @swagger
 * /zonas/listar:
 *   get:
 *     summary: Obtiene todas las zonas con filtros opcionales
 *     tags: [Zonas del Establecimiento]
 *     responses:
 *       200:
 *         description: Lista de zonas
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Zona'
 */
router.get('/listar', zonasController.getZonas);

/**
 * @swagger
 * /zonas/listarHabilitada:
 *   get:
 *     summary: Obtiene todas las zonas con filtros opcionales
 *     tags: [Zonas del Establecimiento]
 *     responses:
 *       200:
 *         description: Lista de zonas
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Zona'
 */
router.get('/listarHabilitada', zonasController.getZonasHabilitadas);

/**
 * @swagger
 * /zonas/buscar:
 *   get:
 *     summary: Obtiene una zona específica por su ID
 *     tags: [Zonas del Establecimiento]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la zona
 *     responses:
 *       200:
 *         description: Detalles de la zona
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Zona'
 *       404:
 *         description: Zona no encontrada
 */
router.get('/buscar', zonaIdValidation, zonasController.getZonaById);

/**
 * @swagger
 * /zonas/guardar:
 *   post:
 *     summary: Crea una nueva zona (con imagen obligatoria)
 *     tags: [Zonas del Establecimiento]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - imagen
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "Terraza Principal"
 *                 description: Nombre de la zona (3-30 caracteres)
 *               descripcion:
 *                 type: string
 *                 example: "Zona exterior con vista al jardín"
 *                 description: Descripción opcional (max 100 caracteres)
 *               estado:
 *                 type: string
 *                 enum: [habilitada, deshabilitada, mantenimiento]
 *                 example: "habilitada"
 *               capacidad_maxima:
 *                 type: integer
 *                 example: 30
 *                 description: Capacidad máxima de comensales
 *               orden_visualizacion:
 *                 type: integer
 *                 example: 2
 *                 description: Orden de visualización
 *               imagen:
 *                 type: string
 *                 format: binary
 *                 description: Imagen representativa (JPEG/PNG)
 *     responses:
 *       201:
 *         description: Zona creada con éxito
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Zona'
 *       400:
 *         description: Error de validación o en imagen
 */

router.post(
  '/guardar',
  uploadZona,
  manejarErroresImagen,
  zonaValidationRules,
  zonasController.createZona
);

/**
 * @swagger
 * /zonas/editar:
 *   put:
 *     summary: Actualiza completamente una zona (con imagen opcional)
 *     tags: [Zonas del Establecimiento]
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
 *               nombre:
 *                 type: string
 *               descripcion:
 *                 type: string
 *               estado:
 *                 type: string
 *                 enum: [habilitada, deshabilitada, mantenimiento]
 *               capacidad_maxima:
 *                 type: integer
 *               orden_visualizacion:
 *                 type: integer
 *               imagen:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Zona actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Zona'
 *       400:
 *         description: Error de validación o en imagen
 *       404:
 *         description: Zona no encontrada
 */
router.put(
  '/editar',
  uploadZona,
  manejarErroresImagen,
  [...zonaIdValidation, ...zonaValidationRules],
  zonasController.updateZona
);



/**
 * @swagger
 * /zonas/eliminar:
 *   delete:
 *     summary: Elimina una zona y su imagen asociada
 *     tags: [Zonas del Establecimiento]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Zona eliminada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       404:
 *         description: Zona no encontrada
 */
router.delete(
  '/eliminar',
  zonaIdValidation,
  zonasController.deleteZona
);

/**
 * @swagger
 * components:
 *   schemas:
 *     Zona:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         nombre:
 *           type: string
 *           example: "Terraza Principal"
 *         descripcion:
 *           type: string
 *           nullable: true
 *           example: "Zona exterior con vista al jardín"
 *         imagen:
 *           type: string
 *           nullable: true
 *           example: "terraza.jpg"
 *         estado:
 *           type: string
 *           enum: [habilitada, deshabilitada, mantenimiento]
 *           example: "habilitada"
 *         capacidad_maxima:
 *           type: integer
 *           nullable: true
 *           example: 30
 *         orden_visualizacion:
 *           type: integer
 *           example: 2
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - nombre
 */

module.exports = router;