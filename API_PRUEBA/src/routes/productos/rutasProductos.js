const { Router } = require('express');
const router = Router();
const { body, query } = require('express-validator');
const productosController = require('../../controllers/productos/controladorProductos');
const Producto = require('../../models/productos/producto');
const Categoria = require('../../models/productos/categoriaProducto');
const Receta = require('../../models/recetas/receta');
const { uploadProducto } = require('../../middlewares/upload');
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

// Reglas de validación
const productoValidationRules = [
  body('nombre')
    .notEmpty().withMessage('El nombre del producto es obligatorio')
    .isLength({ min: 3, max: 100 }).withMessage('El nombre debe tener entre 3 y 100 caracteres'),
  body('codigo')
    .optional()
    .isLength({ max: 15 }).withMessage('El código no debe exceder los 15 caracteres')
    .custom(async (value, { req }) => {
      if (value) {
        const producto = await Producto.findOne({ where: { codigo: value } });
        if (producto && producto.id !== parseInt(req.query?.id)) {
          throw new Error('Este código ya está registrado');
        }
      }
      return true;
    }),
  body('descripcion')
    .optional()
    .isLength({ max: 150 }).withMessage('La descripción no debe exceder los 150 caracteres'),
  body('precio')
    .notEmpty().withMessage('El precio es obligatorio')
    .isDecimal().withMessage('El precio debe ser un número decimal')
    .custom(value => value >= 0).withMessage('El precio no puede ser negativo'),
  body('costo')
    .notEmpty().withMessage('El costo es obligatorio')
    .isDecimal().withMessage('El costo debe ser un número decimal')
    .custom(value => value >= 0).withMessage('El costo no puede ser negativo'),
  body('existencia')
    .optional()
    .isInt().withMessage('La existencia debe ser un número entero')
    .custom(value => value >= 0).withMessage('La existencia no puede ser negativa'),
  body('puntoReorden')
    .optional()
    .isInt().withMessage('El punto de reorden debe ser un número entero')
    .custom(value => value >= 0).withMessage('El punto de reorden no puede ser negativo'),
  body('impuesto')
    .optional()
    .isIn(['Exento', '15%', '18%']).withMessage('El impuesto debe ser Exento, 15% o 18%'),
  body('tipo')
    .optional()
    .isIn(['General', 'Elaborado', 'Promocion', 'Combo', 'Servicio']).withMessage('Tipo de producto inválido'),
  body('tipoUnidad')
    .optional()
    .isIn(['Unidad', 'Docena', 'Caja', 'Paquete', 'Bolsa', 'Gramo', 'Kilogramo', 'Libra', 'Onza', 'Mililitro', 'Litro', 'Galón'])
    .withMessage('Tipo de unidad inválido'),
  body('CategoriaId')
    .optional()
    .isInt().withMessage('El ID de categoría debe ser un número entero')
    .custom(async value => {
      if (value) {
        const categoria = await Categoria.findByPk(value);
        if (!categoria) {
          throw new Error('La categoría no existe');
        }
      }
      return true;
    }),
  body('RecetaId')
    .optional()
    .isInt().withMessage('El ID de receta debe ser un número entero')
    .custom(async value => {
      if (value) {
        const receta = await Receta.findByPk(value);
        if (!receta) {
          throw new Error('La receta no existe');
        }
      }
      return true;
    }),
  body('idprincipal')
    .optional({ checkFalsy: true, nullable: true })
    .customSanitizer(value => value === 'null' ? null : value)
    .if((value) => value !== null && value !== undefined && value !== '')
    .isInt().withMessage('El ID de producto principal debe ser un número entero válido si está presente')
    .custom(async (value, { req }) => {
      const productoPrincipal = await Producto.findByPk(value);
      if (!productoPrincipal) {
        throw new Error('El producto principal con el ID proporcionado no existe');
      }
      if (req.query?.id && value === parseInt(req.query.id)) {
        throw new Error('Un producto no puede ser principal de sí mismo');
      }
      return true;
    }),
  body('cantidadprincipal')
    .optional({ checkFalsy: true, nullable: true })
    .customSanitizer(value => value === 'null' ? null : value)
    .if((value) => value !== null && value !== undefined && value !== '')
    .isFloat().withMessage('La cantidad principal debe ser un número decimal válido si está presente')
    .custom(value => {
      if (parseFloat(value) < 0) {
        throw new Error('La cantidad principal no puede ser negativa');
      }
      return true;
    })
];

const productoIdValidation = [
  query('id')
    .isInt().withMessage('El ID debe ser un número entero')
    .custom(async value => {
      const producto = await Producto.findByPk(value);
      if (!producto) {
        throw new Error('Producto no encontrado');
      }
      return true;
    })
];

const imagenIdValidation = [
  query('imagenId')
    .isInt().withMessage('El ID de imagen debe ser un número entero')
    .custom(async (value, { req }) => {
      if (!req.query.id) {
        throw new Error('Se requiere el ID del producto');
      }
      const imagen = await ProductoImagen.findOne({ 
        where: { 
          id: value,
          productoId: req.query.id 
        } 
      });
      if (!imagen) {
        throw new Error('Imagen no encontrada para este producto');
      }
      return true;
    })
];

/**
 * @swagger
 * tags:
 *   name: Productos
 *   description: Gestión completa de productos
 */

/**
 * @swagger
 * /productos/listar:
 *   get:
 *     summary: Obtiene todos los productos
 *     tags: [Productos]
 *     responses:
 *       200:
 *         description: Lista de productos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Producto'
 */
router.get('/listar', productosController.getProductos);

/**
 * @swagger
 * /productos/listarcatalogo:
 *   get:
 *     summary: Obtiene todos los productos con promoción
 *     tags: [Productos]
 *     responses:
 *       200:
 *         description: Lista de productos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Producto'
 */
router.get('/listarcatalogo', productosController.getCatalogoProductos);

/**
 * @swagger
 * /productos/elaborados:
 *   get:
 *     summary: Obtiene todos los productos elaborados
 *     tags: [Productos]
 *     responses:
 *       200:
 *         description: Lista de productos elaborados
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Producto'
 */
router.get('/elaborados', productosController.getProductosElaborados);

/**
 * @swagger
 * /productos/servicios:
 *   get:
 *     summary: Obtiene todos los productos servicios
 *     tags: [Productos]
 *     responses:
 *       200:
 *         description: Lista de productos servicios
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Producto'
 */
router.get('/servicios', productosController.getProductosServicios);

/**
 * @swagger
 * /productos/sinpromocion:
 *   get:
 *     summary: Obtiene todos los productos sin promoción
 *     tags: [Productos]
 *     responses:
 *       200:
 *         description: Lista de productos sin promoción
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Producto'
 */
router.get('/sinpromocion', productosController.getProductosSinPromocion);

/**
 * @swagger
 * /productos/buscar:
 *   get:
 *     summary: Obtiene un producto específico
 *     tags: [Productos]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto
 *     responses:
 *       200:
 *         description: Detalles del producto
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Producto'
 *       404:
 *         description: Producto no encontrado
 */
router.get('/buscar', productoIdValidation, productosController.getProductoById);

/**
 * @swagger
 * /productos/guardar:
 *   post:
 *     summary: Crea un nuevo producto
 *     tags: [Productos]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - precio
 *               - costo
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "Laptop HP"
 *               codigo:
 *                 type: string
 *                 example: "LP-HP-001"
 *               descripcion:
 *                 type: string
 *                 example: "Laptop HP 15.6 pulgadas"
 *               precio:
 *                 type: number
 *                 format: float
 *                 example: 12000.00
 *               costo:
 *                 type: number
 *                 format: float
 *                 example: 9000.00
 *               existencia:
 *                 type: integer
 *                 example: 10
 *               puntoReorden:
 *                 type: integer
 *                 example: 5
 *               impuesto:
 *                 type: string
 *                 enum: ["Exento", "15%", "18%"]
 *                 example: "15%"
 *               tipo:
 *                 type: string
 *                 enum: ["General", "Elaborado", "Promocion", "Combo", "Servicio"]
 *                 example: "General"
 *               tiempoPreparacion:
 *                 type: integer
 *               tipoUnidad:
 *                 type: string
 *                 enum: ["Unidad", "Litro"]
 *                 example: "Unidad"
 *               CategoriaId:
 *                 type: integer
 *                 example: 1
 *               RecetaId:
 *                 type: integer
 *                 example: 1
 *               estado:
 *                 type: string
 *                 enum: ["Activo", "Inactivo"]
 *                 example: "Activo"
 *               promocion:
 *                 type: string
 *                 enum: ["Activo", "Inactivo"]
 *                 example: "Activo"
 *               idprincipal:
 *                 type: integer
 *                 example: null
 *               cantidadprincipal:
 *                 type: number
 *                 format: float
 *                 example: 0
 *               imagenes:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *               comboComponentes:
 *                 type: string
 *                 format: json
 *                 description: |
 *                   Si el tipo de producto es "Combo", este campo es obligatorio y debe ser un array JSON.
 *                   Ejemplo: `[{"componenteProductoId": 2, "cantidad": 2}, {"componenteProductoId": 1, "cantidad": 2}]`
 *                 example: '[{"componenteProductoId": 2, "cantidad": 2}, {"componenteProductoId": 1, "cantidad": 2}]'
 *     responses:
 *       201:
 *         description: Producto creado con éxito
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Producto'
 *       400:
 *         description: Error de validación
 */
router.post(
  '/guardar',
  uploadProducto,
  manejarErroresImagen,
  productoValidationRules,
  productosController.createProducto
);

/**
 * @swagger
 * /productos/editar:
 *   put:
 *     summary: Actualiza un producto existente
 *     tags: [Productos]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *               codigo:
 *                 type: string
 *               descripcion:
 *                 type: string
 *               precio:
 *                 type: number
 *                 format: float
 *               costo:
 *                 type: number
 *                 format: float
 *               existencia:
 *                 type: integer
 *               puntoReorden:
 *                 type: integer
 *               impuesto:
 *                 type: string
 *               tipo:
 *                 type: string
 *               tiempoPreparacion:
 *                 type: integer
 *               tipoUnidad:
 *                 type: string
 *               CategoriaId:
 *                 type: integer
 *               RecetaId:
 *                 type: integer
 *               estado:
 *                 type: string
 *                 enum: ["Activo", "Inactivo"]
 *                 example: "Activo"
 *               promocion:
 *                 type: string
 *                 enum: ["Activo", "Inactivo"]
 *               idprincipal:
 *                 type: integer
 *               cantidadprincipal:
 *                 type: number
 *                 format: float
 *               imagenesAEliminar:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 description: IDs de las imágenes a eliminar
 *               imagenes:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Nuevas imágenes a agregar
 *               comboComponentes:
 *                 type: string
 *                 format: json
 *                 description: |
 *                   Define los productos que componen este combo. Si se envía, reemplaza los existentes.
 *                   Ejemplo: `[{"componenteProductoId": 2, "cantidad": 2}, {"componenteProductoId": 1, "cantidad": 2}]`
 *                 example: '[{"componenteProductoId": 2, "cantidad": 2}, {"componenteProductoId": 1, "cantidad": 2}]'
 *     responses:
 *       200:
 *         description: Producto actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Producto'
 *       400:
 *         description: Error de validación
 *       404:
 *         description: Producto no encontrado
 */
router.put(
  '/editar',
  uploadProducto,
  manejarErroresImagen,
  [...productoIdValidation, ...productoValidationRules],
  productosController.updateProducto
);

/**
 * @swagger
 * /productos/eliminar:
 *   delete:
 *     summary: Desactiva un producto
 *     tags: [Productos]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Producto desactivado exitosamente
 *       404:
 *         description: Producto no encontrado
 */
router.delete(
  '/eliminar',
  productoIdValidation,
  productosController.deleteProducto
);

/**
 * @swagger
 * components:
 *   schemas:
 *     Producto:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         nombre:
 *           type: string
 *           example: "Laptop HP"
 *         codigo:
 *           type: string
 *           example: "LP-HP-001"
 *         descripcion:
 *           type: string
 *           example: "Laptop HP 15.6 pulgadas"
 *         precio:
 *           type: number
 *           format: float
 *           example: 12000.00
 *         costo:
 *           type: number
 *           format: float
 *           example: 9000.00
 *         existencia:
 *           type: integer
 *           example: 10
 *         puntoReorden:
 *           type: integer
 *           example: 5
 *         impuesto:
 *           type: string
 *           enum: ["Exento", "15%", "18%"]
 *           example: "15%"
 *         tipo:
 *           type: string
 *           enum: ["General", "Elaborado", "Promocion", "Combo", "Servicio"]
 *           example: "General"
 *         tipoUnidad:
 *           type: string
 *           enum: ["Unidad", "Litro"]
 *           example: "Unidad"
 *         CategoriaId:
 *           type: integer
 *           example: 1
 *         RecetaId:
 *           type: integer
 *           example: 1
 *         estado:
 *           type: string
 *           enum: ["Activo", "Inactivo"]
 *           example: "Activo"
 *         promocion:
 *           type: string
 *           enum: ["Activo", "Inactivo"]
 *           example: "Activo"
 *         idprincipal:
 *           type: integer
 *           example: null
 *         cantidadprincipal:
 *           type: number
 *           format: float
 *           example: 0
 *         Tipo:
 *           $ref: '#/components/schemas/CategoriaProducto'
 *         ImagenProductos:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ProductoImagen'
 *         Combos:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ComboDetalle'
 *       required:
 *         - nombre
 *         - precio
 *         - costo
 *
 *     ProductoImagen:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         imagen:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *       required:
 *         - imagen
 *
 *     CategoriaProducto:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         Categoria:
 *           type: string
 *           example: "Electrónica"
 *       required:
 *         - Categoria
 *
 *     ComboDetalle:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 10
 *         productoId:
 *           type: integer
 *           example: 1
 *         productoId2:
 *           type: integer
 *           example: 5
 *         cantidad:
 *           type: integer
 *           example: 2
 *         ProductoComponente:
 *           $ref: '#/components/schemas/ProductoMini'
 *       required:
 *         - productoId
 *         - productoId2
 *         - cantidad
 *
 *     ProductoMini:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 5
 *         nombre:
 *           type: string
 *           example: "Teclado Mecánico"
 *         precio:
 *           type: number
 *           format: float
 *           example: 75.00
 *       required:
 *         - id
 *         - nombre
 *         - precio
 */

module.exports = router;