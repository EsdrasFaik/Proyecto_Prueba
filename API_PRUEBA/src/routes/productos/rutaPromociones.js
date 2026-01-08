const { Router } = require('express');
const router = Router();
const { body, query } = require('express-validator');
const { validationResult } = require('express-validator');

const promocionesController = require('../../controllers/productos/controladorPromociones');
const Promocion = require('../../models/productos/promociones');
const Producto = require('../../models/productos/producto');

// Middleware para manejar los resultados de la validación
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array().map(err => err.msg) });
    }
    next();
};

// Reglas de validación para el ID de la promoción (como query parameter)
const promocionIdValidation = [
    query('id')
        .notEmpty().withMessage('El ID de la promoción es obligatorio.')
        .isInt({ min: 1 }).withMessage('El ID debe ser un número entero positivo.')
        .custom(async (value) => {
            const promocion = await Promocion.findByPk(value);
            if (!promocion) {
                throw new Error('Promoción no encontrada.');
            }
            return true;
        })
];

// Reglas de validación para los datos de la promoción en el body (creación y actualización)
const promocionValidationRules = [
    body('nombre')
        .notEmpty().withMessage('El nombre de la promoción es obligatorio')
        .isLength({ min: 3, max: 60 }).withMessage('El nombre debe tener entre 3 y 60 caracteres')
        .custom(async (value, { req }) => {
            const promocion = await Promocion.findOne({ where: { nombre: value } });
            // Permite que el nombre sea el mismo si es la misma promoción siendo editada
            if (promocion && (!req.query.id || promocion.id !== parseInt(req.query.id))) {
                throw new Error('Ya existe una promoción con este nombre');
            }
            return true;
        }),

    body('descripcion') // Added validation for description
        .optional()
        .isString().withMessage('La descripción debe ser texto.'),

    body('tipo')
        .notEmpty().withMessage('El tipo de promoción es obligatorio')
        .isIn(['Descuento', 'Combo', '2x1', 'Cantidad'])
        .withMessage('Tipo de promoción no válido'),

    body('fecha_inicio')
        .optional({ nullable: true, checkFalsy: true })
        .isISO8601().withMessage('Fecha de inicio no válida (formato ISO8601)'),

    body('fecha_fin')
        .optional({ nullable: true, checkFalsy: true })
        .isISO8601().withMessage('Fecha de fin no válida (formato ISO8601)'),

    body('fecha_inicio')
        .optional({ nullable: true, checkFalsy: true })
        .custom((value, { req }) => {
            if (value && req.body.fecha_fin && new Date(value) > new Date(req.body.fecha_fin)) {
                throw new Error('La fecha de inicio no puede ser mayor a la fecha de fin');
            }
            return true;
        }),

    // --- NEW VALIDATION FOR 'dias' FIELD ---
    body('dias')
        .optional()
        .custom((value) => {
            // If it's an array, validate each element
            if (Array.isArray(value)) {
                const validDays = ['Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado', 'Domingo'];
                const invalidDays = value.filter(day => !validDays.includes(day));
                if (invalidDays.length > 0) {
                    throw new Error(`Día(s) no válido(s): ${invalidDays.join(', ')}. Días permitidos: ${validDays.join(', ')}.`);
                }
            } else if (typeof value === 'string' && value.length > 0) {
                // If it's a string, split and validate each part
                const daysArray = value.split(',').map(day => day.trim());
                const validDays = ['Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado', 'Domingo'];
                const invalidDays = daysArray.filter(day => day !== '' && !validDays.includes(day));
                if (invalidDays.length > 0) {
                    throw new Error(`Día(s) no válido(s) en la cadena: ${invalidDays.join(', ')}. Días permitidos: ${validDays.join(', ')}.`);
                }
            }
            return true;
        }).withMessage('Los días deben ser un array de nombres de días válidos o una cadena de días separados por comas.'),
    // --- END NEW VALIDATION FOR 'dias' FIELD ---

    body('hora_inicio')
        .optional({ nullable: true, checkFalsy: true })
        .matches(/^([01]\d|2[0-3]):([0-5]\d)$/) // Eliminado el grupo de segundos
        .withMessage('Hora de inicio no válida (formato HH:MM)'),

    body('hora_fin')
        .optional({ nullable: true, checkFalsy: true })
        .matches(/^([01]\d|2[0-3]):([0-5]\d)$/) // Eliminado el grupo de segundos
        .withMessage('Hora de fin no válida (formato HH:MM)'),

    body('hora_inicio')
        .optional({ nullable: true, checkFalsy: true })
        .custom((value, { req }) => {
            if (value && req.body.hora_fin && value > req.body.hora_fin) {
                throw new Error('La hora de inicio no puede ser mayor a la hora de fin');
            }
            return true;
        }),

    body('max_usos')
        .trim()
        .customSanitizer(value => (value === '' ? 0 : value)) // convierte '' en 0
        .toInt()
        .isInt({ min: 0 }).withMessage('Máximo de usos debe ser un entero positivo'),

    body('max_usos_por_cliente')
        .trim()
        .customSanitizer(value => (value === '' ? 0 : value))
        .toInt()
        .isInt({ min: 0 }).withMessage('Máximo de usos por cliente debe ser un entero positivo'),


    body('estado')
        .optional()
        .isIn(['Activa', 'Inactiva', 'Agotada']).withMessage('Estado no válido'),

    // Validaciones para el array de productosPromocion
    body('productosPromocion')
        .optional()
        .isArray().withMessage('Los productos de promoción deben ser un array')
        .custom(async (items, { req }) => {
            const tipoPromocion = req.body.tipo;

            if (items && items.length > 0) {
                for (const item of items) {
                    if (!item.productoId) {
                        throw new Error('Cada producto de promoción debe especificar un productoId.');
                    }

                    const producto = await Producto.findByPk(item.productoId);
                    if (!producto) {
                        throw new Error(`Producto con ID ${item.productoId} no encontrado.`);
                    }

                    if (item.cantidad === undefined || item.cantidad === null || !Number.isInteger(item.cantidad) || item.cantidad < 1) {
                        throw new Error(`La cantidad debe ser un entero positivo para el producto con ID ${item.productoId}.`);
                    }

                    // VALIDACIONES ESPECÍFICAS PARA EL TIPO 'Descuento'
                    if (tipoPromocion === 'Descuento') {
                        const hasPrecioPromocional = item.precioPromocional !== undefined && item.precioPromocional !== null && !isNaN(parseFloat(item.precioPromocional));
                        const hasPorcentajeDescuento = item.porcentajeDescuento !== undefined && item.porcentajeDescuento !== null && !isNaN(parseFloat(item.porcentajeDescuento));

                        if (!hasPrecioPromocional && !hasPorcentajeDescuento) {
                            throw new Error(`Para el tipo 'Descuento', el producto con ID ${item.productoId} debe tener un 'precioPromocional' o un 'porcentajeDescuento'.`);
                        }

                        if (hasPrecioPromocional) {
                            const parsedPrecio = parseFloat(item.precioPromocional);
                            if (parsedPrecio < 0) {
                                throw new Error(`El precio promocional del producto con ID ${item.productoId} no puede ser negativo.`);
                            }
                        }

                        if (hasPorcentajeDescuento) {
                            const parsedPorcentaje = parseFloat(item.porcentajeDescuento);
                            if (parsedPorcentaje < 0 || parsedPorcentaje > 100) {
                                throw new Error(`El porcentaje de descuento del producto con ID ${item.productoId} debe estar entre 0 y 100.`);
                            }
                        }
                    } else {
                        // Para otros tipos de promoción, estos campos deben ser nulos o no enviados
                        if (item.precioPromocional !== undefined && item.precioPromocional !== null) {
                            throw new Error(`El precioPromocional no debe ser especificado para el tipo de promoción '${tipoPromocion}' en el producto con ID ${item.productoId}.`);
                        }
                        if (item.porcentajeDescuento !== undefined && item.porcentajeDescuento !== null) {
                            throw new Error(`El porcentajeDescuento no debe ser especificado para el tipo de promoción '${tipoPromocion}' en el producto con ID ${item.productoId}.`);
                        }
                    }
                }
            }
            return true;
        })
];

/**
 * @swagger
 * tags:
 *   - name: Promociones
 *     description: Gestión completa de promociones y sus productos asociados
 */

/**
 * @swagger
 * /promociones/listar:
 *   get:
 *     summary: Obtiene todas las promociones con filtros opcionales
 *     tags: [Promociones]
 *     parameters:
 *       - in: query
 *         name: nombre
 *         schema:
 *           type: string
 *         description: Búsqueda parcial por nombre de promoción
 *       - in: query
 *         name: tipo
 *         schema:
 *           type: string
 *           enum: [descuento, combo, 2x1, cantidad, precio_especial]
 *         description: Filtrar por tipo de promoción
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *           enum: [activa, inactiva, agotada]
 *         description: Filtrar por estado de la promoción
 *       - in: query
 *         name: fecha_inicio_desde
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar promociones con fecha de inicio mayor o igual
 *       - in: query
 *         name: fecha_inicio_hasta
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar promociones con fecha de inicio menor o igual
 *       - in: query
 *         name: fecha_fin_desde
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar promociones con fecha de fin mayor o igual
 *       - in: query
 *         name: fecha_fin_hasta
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar promociones con fecha de fin menor o igual
 *       - in: query
 *         name: dia_semana
 *         schema:
 *           type: string
 *           enum: [lunes, martes, miercoles, jueves, viernes, sabado, domingo]
 *         description: Filtrar promociones que aplican en un día específico
 *       - in: query
 *         name: activas_hoy
 *         schema:
 *           type: boolean
 *         description: Filtrar solo promociones activas hoy (considera fechas, días y horarios)
 *       - in: query
 *         name: incluirProductos
 *         schema:
 *           type: boolean
 *         description: Incluir productos asociados a cada promoción
 *     responses:
 *       200:
 *         description: Lista de promociones
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Promocion'
 */
router.get(
    '/listar',
    promocionesController.getPromociones
);

/**
 * @swagger
 * /promociones/buscar:
 *   get:
 *     summary: Obtiene una promoción específica por su ID con sus productos asociados
 *     tags: [Promociones]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la promoción
 *     responses:
 *       200:
 *         description: Detalles de la promoción con sus productos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Promocion'
 *       400:
 *         description: Error de validación (ej. ID no válido)
 *       404:
 *         description: Promoción no encontrada
 */
router.get(
    '/buscar',
    promocionIdValidation,
    handleValidationErrors,
    promocionesController.getPromocionById
);

/**
 * @swagger
 * /promociones/guardar:
 *   post:
 *     summary: Crea una nueva promoción con sus productos asociados
 *     tags: [Promociones]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PromocionInput'
 *     responses:
 *       201:
 *         description: Promoción creada con éxito, incluyendo sus productos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Promocion'
 *       400:
 *         description: Error de validación
 */
router.post(
    '/guardar',
    [...promocionValidationRules,],
    handleValidationErrors,
    promocionesController.createPromocion
);

/**
 * @swagger
 * /promociones/editar:
 *   put:
 *     summary: Actualiza completamente una promoción y sus productos asociados
 *     tags: [Promociones]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la promoción
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PromocionInput'
 *     responses:
 *       200:
 *         description: Promoción actualizada exitosamente, incluyendo sus productos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Promocion'
 *       400:
 *         description: Error de validación
 *       404:
 *         description: Promoción no encontrada
 */
router.put(
    '/editar',
    [...promocionIdValidation, ...promocionValidationRules,],
    handleValidationErrors,
    promocionesController.updatePromocion
);

/**
 * @swagger
 * /promociones/eliminar:
 *   delete:
 *     summary: Elimina una promoción y todos sus productos asociados
 *     tags: [Promociones]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la promoción
 *     responses:
 *       200:
 *         description: Promoción eliminada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Promoción eliminada correctamente
 *       404:
 *         description: Promoción no encontrada
 */
router.delete(
    '/eliminar',
    promocionIdValidation,
    handleValidationErrors,
    promocionesController.deletePromocion
);

/**
 * @swagger
 * components:
 *   schemas:
 *     Promocion:
 *       type: object
 *       required:
 *         - nombre
 *         - tipo
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         nombre:
 *           type: string
 *           example: "Happy Hour"
 *         descripcion:
 *           type: string
 *           nullable: true
 *           example: "2x1 en bebidas"
 *         tipo:
 *           type: string
 *           enum: [descuento, combo, 2x1, cantidad, precio_especial]
 *           example: "2x1"
 *         fecha_inicio:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: "2023-10-27T10:00:00Z"
 *         fecha_fin:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: "2023-10-27T20:00:00Z"
 *         aplica_lunes:
 *           type: string
 *           enum: [Activo, Inactivo]
 *           example: "Activo"
 *         aplica_martes:
 *           type: string
 *           enum: [Activo, Inactivo]
 *           example: "Activo"
 *         aplica_miercoles:
 *           type: string
 *           enum: [Activo, Inactivo]
 *           example: "Activo"
 *         aplica_jueves:
 *           type: string
 *           enum: [Activo, Inactivo]
 *           example: "Activo"
 *         aplica_viernes:
 *           type: string
 *           enum: [Activo, Inactivo]
 *           example: "Activo"
 *         aplica_sabado:
 *           type: string
 *           enum: [Activo, Inactivo]
 *           example: "Inactivo"
 *         aplica_domingo:
 *           type: string
 *           enum: [Activo, Inactivo]
 *           example: "Inactivo"
 *         hora_inicio:
 *           type: string
 *           format: time
 *           nullable: true
 *           example: "18:00:00"
 *         hora_fin:
 *           type: string
 *           format: time
 *           nullable: true
 *           example: "20:00:00"
 *         max_usos:
 *           type: integer
 *           nullable: true
 *           example: 100
 *         max_usos_por_cliente:
 *           type: integer
 *           nullable: true
 *           example: 2
 *         estado:
 *           type: string
 *           enum: [activa, inactiva, agotada]
 *           example: "activa"
 *         ProductoPromocions:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ProductoPromocion'
 *     
 *     PromocionInput:
 *       type: object
 *       required:
 *         - nombre
 *         - tipo
 *       properties:
 *         nombre:
 *           type: string
 *           example: "Happy Hour de Bebidas"
 *         descripcion:
 *           type: string
 *           nullable: true
 *           example: "Compra 1, lleva 2 en bebidas seleccionadas."
 *         tipo:
 *           type: string
 *           enum: [descuento, combo, 2x1, cantidad, precio_especial]
 *           example: "2x1"
 *         fecha_inicio:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: "2023-11-01T09:00:00Z"
 *         fecha_fin:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: "2023-11-30T23:59:59Z"
 *         aplica_lunes:
 *           type: string
 *           enum: [Activo, Inactivo]
 *           example: "Activo"
 *         aplica_martes:
 *           type: string
 *           enum: [Activo, Inactivo]
 *           example: "Activo"
 *         aplica_miercoles:
 *           type: string
 *           enum: [Activo, Inactivo]
 *           example: "Activo"
 *         aplica_jueves:
 *           type: string
 *           enum: [Activo, Inactivo]
 *           example: "Activo"
 *         aplica_viernes:
 *           type: string
 *           enum: [Activo, Inactivo]
 *           example: "Activo"
 *         aplica_sabado:
 *           type: string
 *           enum: [Activo, Inactivo]
 *           example: "Inactivo"
 *         aplica_domingo:
 *           type: string
 *           enum: [Activo, Inactivo]
 *           example: "Inactivo"
 *         hora_inicio:
 *           type: string
 *           format: time
 *           nullable: true
 *           example: "17:00:00"
 *         hora_fin:
 *           type: string
 *           format: time
 *           nullable: true
 *           example: "19:00:00"
 *         max_usos:
 *           type: integer
 *           nullable: true
 *           example: 500
 *         max_usos_por_cliente:
 *           type: integer
 *           nullable: true
 *           example: 5
 *         estado:
 *           type: string
 *           enum: [activa, inactiva, agotada]
 *           example: "activa"
 *         productosPromocion:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ProductoPromocionInput'
 *     
 *     ProductoPromocion:
 *       type: object
 *       required:
 *         - promocionId
 *         - productoId
 *         - cantidad
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         promocionId:
 *           type: integer
 *           example: 1
 *         productoId:
 *           type: integer
 *           example: 5
 *         cantidad:
 *           type: integer
 *           example: 2
 *         precioPromocional:
 *           type: number
 *           format: float
 *           example: 15.00
 *         porcentajeDescuento:
 *           type: number
 *           format: float
 *           example: 15.00
 *         Producto:
 *           $ref: '#/components/schemas/Producto'
 *     
 *     ProductoPromocionInput:
 *       type: object
 *       required:
 *         - productoId
 *         - cantidad
 *       properties:
 *         id:
 *           type: integer
 *           nullable: true
 *           example: 1
 *         productoId:
 *           type: integer
 *           example: 5
 *         cantidad:
 *           type: integer
 *           example: 2
 *         precioPromocional:
 *           type: number
 *           format: float
 *           example: 15.00
 *         porcentajeDescuento:
 *           type: number
 *           format: float
 *           example: 15.00
 *     
 *     Producto:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         nombre:
 *           type: string
 *           example: "Cerveza Lager"
 *         precio:
 *           type: number
 *           format: float
 *           example: 3.50
 *     
 *     Categoria:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         nombre:
 *           type: string
 */

module.exports = router;