const { Router } = require('express');
const router = Router();
const { body, query } = require('express-validator'); // Importar 'query' en lugar de 'param'
const mesasController = require('../../controllers/zonas/controladorMesaZona');
const Mesa = require('../../models/zonas/mesaZona');
const Zona = require('../../models/zonas/zona');

// Reglas de validación
const mesaValidationRules = [
  // Validaciones para los datos en el body (para crear y actualizar)
  body('zonaId')
    .notEmpty().withMessage('El ID de zona es obligatorio')
    .isInt().withMessage('El ID de zona debe ser un número entero')
    .custom(async (value) => {
      const zona = await Zona.findByPk(value);
      if (!zona) {
        throw new Error('La zona especificada no existe');
      }
      return true;
    }),
  
  body('codigo')
    .notEmpty().withMessage('El código de mesa es obligatorio')
    .isLength({ min: 1, max: 10 }).withMessage('El código debe tener entre 1 y 10 caracteres')
    .custom(async (value, { req }) => {
      // Para la validación de código único en actualizar, ahora se usa req.query.id
      const mesa = await Mesa.findOne({ where: { codigo: value } });
      if (mesa && (!req.query.id || mesa.id !== parseInt(req.query.id))) {
        throw new Error('Ya existe una mesa con este código');
      }
      return true;
    }),
  
  body('nombre_mostrar')
    .optional()
    .isLength({ max: 20 }).withMessage('El nombre para mostrar no debe exceder los 20 caracteres'),
  
  body('capacidad')
    .notEmpty().withMessage('La capacidad es obligatoria')
    .isInt({ min: 1 }).withMessage('La capacidad debe ser un número entero positivo'),
  
  body('ubicacion_x')
    .optional()
    .isInt().withMessage('La coordenada X debe ser un número entero'),
  
  body('ubicacion_y')
    .optional()
    .isInt().withMessage('La coordenada Y debe ser un número entero'),
  
  body('estado')
    .optional()
    .isIn(['libre', 'ocupada', 'reservada', 'limpieza', 'mantenimiento'])
    .withMessage('Estado no válido'),
  
  body('habilitado')
    .optional()
    .isIn(['habilitada', 'deshabilitada'])
    .withMessage('Estado habilitado no válido'),
  
  body('notas')
    .optional()
    .isLength({ max: 500 }).withMessage('Las notas no deben exceder los 500 caracteres')
];

// Validaciones para el ID de la mesa, ahora como query parameter
const mesaIdValidation = [
  query('id') // Cambiado de param('id') a query('id')
    .notEmpty().withMessage('El ID de mesa es obligatorio') // Se agrega esta validación ya que query params pueden ser opcionales
    .isInt().withMessage('El ID debe ser un número entero')
    .custom(async (value) => {
      const mesa = await Mesa.findByPk(value);
      if (!mesa) {
        throw new Error('Mesa no encontrada');
      }
      return true;
    })
];

// Validaciones para el estado de la mesa, ahora como query parameter
const estadoMesaValidation = [
  query('estado') // Cambiado de body('estado') a query('estado')
    .notEmpty().withMessage('El estado es requerido')
    .isIn(['libre', 'ocupada', 'reservada', 'limpieza', 'mantenimiento'])
    .withMessage('Estado no válido')
];

// Validaciones para el estado habilitado de la mesa, ahora como query parameter
const habilitadoMesaValidation = [
  query('habilitado') // Cambiado de body('habilitado') a query('habilitado')
    .notEmpty().withMessage('El estado habilitado es requerido')
    .isIn(['habilitada', 'deshabilitada'])
    .withMessage('Estado habilitado no válido')
];

/**
 * @swagger
 * tags:
 *   name: Mesas del Establecimiento
 *   description: Gestión completa de mesas del establecimiento
 */

/**
 * @swagger
 * /mesas/listar:
 *   get:
 *     summary: Obtiene todas las mesas con filtros opcionales
 *     tags: [Mesas del Establecimiento]
 *     parameters:
 *       - in: query
 *         name: zonaId
 *         schema:
 *           type: integer
 *         description: Filtrar por ID de zona
 *       - in: query
 *         name: codigo
 *         schema:
 *           type: string
 *         description: Búsqueda parcial por código de mesa
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *           enum: [libre, ocupada, reservada, limpieza, mantenimiento]
 *         description: Filtrar por estado de la mesa
 *       - in: query
 *         name: habilitado
 *         schema:
 *           type: string
 *           enum: [habilitada, deshabilitada]
 *         description: Filtrar por estado habilitado/deshabilitado
 *       - in: query
 *         name: capacidad_min
 *         schema:
 *           type: integer
 *         description: Capacidad mínima de la mesa
 *       - in: query
 *         name: capacidad_max
 *         schema:
 *           type: integer
 *         description: Capacidad máxima de la mesa
 *       - in: query
 *         name: incluirZona
 *         schema:
 *           type: boolean
 *         description: Incluir información de la zona asociada
 *     responses:
 *       200:
 *         description: Lista de mesas
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Mesa'
 */
router.get('/listar', mesasController.getMesas);

/**
 * @swagger
 * /mesas/buscar:
 *   get:
 *     summary: Obtiene una mesa específica por su ID
 *     tags: [Mesas del Establecimiento]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la mesa
 *     responses:
 *       200:
 *         description: Detalles de la mesa
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mesa'
 *       404:
 *         description: Mesa no encontrada
 */
router.get('/buscar', mesaIdValidation, mesasController.getMesaById);

/**
 * @swagger
 * /mesas/guardar:
 *   post:
 *     summary: Crea una nueva mesa
 *     tags: [Mesas del Establecimiento]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - zonaId
 *               - codigo
 *               - capacidad
 *             properties:
 *               zonaId:
 *                 type: integer
 *                 example: 1
 *                 description: ID de la zona donde está ubicada la mesa
 *               codigo:
 *                 type: string
 *                 example: "MESA-01"
 *                 description: Código único de la mesa (1-10 caracteres)
 *               nombre_mostrar:
 *                 type: string
 *                 example: "Mesa VIP"
 *                 description: Nombre para mostrar (opcional, max 20 caracteres)
 *               capacidad:
 *                 type: integer
 *                 example: 4
 *                 description: Capacidad de comensales (mínimo 1)
 *               ubicacion_x:
 *                 type: integer
 *                 example: 100
 *                 description: Coordenada X para disposición visual (opcional)
 *               ubicacion_y:
 *                 type: integer
 *                 example: 150
 *                 description: Coordenada Y para disposición visual (opcional)
 *               estado:
 *                 type: string
 *                 enum: [libre, ocupada, reservada, limpieza, mantenimiento]
 *                 example: "libre"
 *                 description: Estado inicial de la mesa (opcional, default "libre")
 *               habilitado:
 *                 type: string
 *                 enum: [habilitada, deshabilitada]
 *                 example: "habilitada"
 *                 description: Estado habilitado (opcional, default "habilitada")
 *               notas:
 *                 type: string
 *                 example: "Mesa cerca de la ventana"
 *                 description: Notas adicionales (opcional, max 500 caracteres)
 *     responses:
 *       201:
 *         description: Mesa creada con éxito
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mesa'
 *       400:
 *         description: Error de validación
 */
router.post('/guardar', mesaValidationRules, mesasController.createMesa);

/**
 * @swagger
 * /mesas/editar:
 *   put:
 *     summary: Actualiza completamente una mesa
 *     tags: [Mesas del Establecimiento]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la mesa a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Mesa'
 *     responses:
 *       200:
 *         description: Mesa actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mesa'
 *       400:
 *         description: Error de validación
 *       404:
 *         description: Mesa no encontrada
 */
router.put('/editar', [...mesaIdValidation, ...mesaValidationRules], mesasController.updateMesa);

/**
 * @swagger
 * /mesas/eliminar:
 *   delete:
 *     summary: Elimina una mesa
 *     tags: [Mesas del Establecimiento]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la mesa a eliminar
 *     responses:
 *       200:
 *         description: Mesa eliminada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       404:
 *         description: Mesa no encontrada
 */
router.delete('/eliminar', mesaIdValidation, mesasController.deleteMesa);



/**
 * @swagger
 * components:
 *   schemas:
 *     Mesa:
 *       type: object
 *       required:
 *         - zonaId
 *         - codigo
 *         - capacidad
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         zonaId:
 *           type: integer
 *           example: 1
 *         codigo:
 *           type: string
 *           example: "MESA-01"
 *         nombre_mostrar:
 *           type: string
 *           nullable: true
 *           example: "Mesa VIP"
 *         capacidad:
 *           type: integer
 *           example: 4
 *         ubicacion_x:
 *           type: integer
 *           nullable: true
 *           example: 100
 *         ubicacion_y:
 *           type: integer
 *           nullable: true
 *           example: 150
 *         estado:
 *           type: string
 *           enum: [libre, ocupada, reservada, limpieza, mantenimiento]
 *           example: "libre"
 *         habilitado:
 *           type: string
 *           enum: [habilitada, deshabilitada]
 *           example: "habilitada"
 *         notas:
 *           type: string
 *           nullable: true
 *           example: "Mesa cerca de la ventana"
 *         Zona:
 *           $ref: '#/components/schemas/Zona'
 *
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
 */

module.exports = router;
