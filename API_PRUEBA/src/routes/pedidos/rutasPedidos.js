const { Router } = require('express');
const router = Router();
const { body, query } = require('express-validator');
const { validationResult } = require('express-validator');

// Controlador y models para validación
const pedidosController = require('../../controllers/pedidos/controladorPedido');
const Pedido = require('../../models/pedidos/pedido');
const Cliente = require('../../models/clientes/cliente');
const Empleado = require('../../models/empleados/empleado');
const Mesa = require('../../models/zonas/mesaZona');

// Estados y modalidades válidos para los pedidos
const ESTADOS_VALIDOS = ['pedido', 'preparacion', 'listo', 'entregado', 'cancelado'];
const MODALIDADES_VALIDAS = ['ME', 'LL', 'DO'];

// Middleware para manejar los resultados de la validación
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array().map(err => err.msg) });
    }
    next();
};


const pedidoIdValidation = [
    query('id')
        .notEmpty().withMessage('El ID del pedido es obligatorio.')
        .isInt({ min: 1 }).withMessage('El ID del pedido debe ser un número entero positivo.')
        .custom(async (value) => {
            const pedido = await Pedido.findByPk(value);
            if (!pedido) {
                throw new Error('Pedido no encontrado.');
            }
            return true;
        })
];


const queryValidationRules = [
    query('estado')
        .optional()
        .isIn(ESTADOS_VALIDOS).withMessage(`El estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}`),
    query('fechaInicio')
        .optional()
        .isISO8601().withMessage('La fecha de inicio debe tener un formato de fecha válido (YYYY-MM-DD).'),
    query('fechaFin')
        .optional()
        .isISO8601().withMessage('La fecha de fin debe tener un formato de fecha válido (YYYY-MM-DD).')
];

// Reglas de validación para la creación de pedidos (body)
const createPedidoValidationRules = [
    body('clienteId')
        .notEmpty().withMessage('El ID del cliente es obligatorio.')
        .isInt({ min: 1 }).withMessage('El ID del cliente debe ser un número entero.')
        .custom(async (value) => {
            const cliente = await Cliente.findByPk(value);
            if (!cliente) throw new Error('El cliente especificado no existe.');
            return true;
        }),
    body('empleadoId')
        .optional()
        .isInt({ min: 1 }).withMessage('El ID del empleado debe ser un número entero.')
        .custom(async (value) => {
            const empleado = await Empleado.findByPk(value);
            if (!empleado) throw new Error('El empleado especificado no existe.');
            return true;
        }),
    body('modalidad')
        .notEmpty().withMessage('La modalidad es obligatoria.')
        .isIn(MODALIDADES_VALIDAS).withMessage(`La modalidad debe ser una de: ${MODALIDADES_VALIDAS.join(', ')}`),
    body('Nota')
        .optional()
        .isLength({ max: 255 }).withMessage('La nota no puede exceder los 255 caracteres.'),
    body('detalles')
        .isArray({ min: 1 }).withMessage('El pedido debe contener al menos un producto en sus detalles.'),
    body('detalles.*.productoId')
        .notEmpty().withMessage('El ID del producto en los detalles es obligatorio.')
        .isInt({ min: 1 }).withMessage('El ID del producto debe ser un entero positivo.'),
    body('detalles.*.cantidad')
        .notEmpty().withMessage('La cantidad del producto es obligatoria.')
        .isInt({ min: 1 }).withMessage('La cantidad debe ser al menos 1.'),
    body('mesaId')
        .if(body('modalidad').equals('ME'))
        .isInt({ min: 1 }).withMessage('El ID de mesa debe ser un número entero.')
        .custom(async (value) => {
            const mesa = await Mesa.findByPk(value);
            if (!mesa) throw new Error('La mesa especificada no existe.');
            return true;
        }),
    // Validaciones condicionales para modalidad 'DO' (Domicilio)
    body('direccion')
        .if(body('modalidad').equals('DO'))
        .notEmpty().withMessage('La dirección es obligatoria para modalidad DO.')
        .isString().withMessage('La dirección debe ser una cadena de texto.'),
    body('longitud')
        .if(body('modalidad').equals('DO'))
        .notEmpty().withMessage('La longitud es obligatoria para modalidad DO.')
        .isFloat().withMessage('La longitud debe ser un número decimal.'),
    body('latitud')
        .if(body('modalidad').equals('DO'))
        .notEmpty().withMessage('La latitud es obligatoria para modalidad DO.')
        .isFloat().withMessage('La latitud debe ser un número decimal.')
];

const clienteIdValidation = [
    query('clienteId').isInt().withMessage('El ID debe ser un número entero')
        .custom(async (value) => {
            if (value) {
                const buscarCliente = await Cliente.findByPk(value);
                if (!buscarCliente) {
                    throw new Error('Cliente no encontrado');
                }
            }
        }),
];

// Reglas de validación para la actualización de pedidos (body)
const updatePedidoBodyValidationRules = [
    body('clienteId')
        .optional()
        .isInt({ min: 1 }).withMessage('El ID del cliente debe ser un número entero.')
        .custom(async (value) => {
            const cliente = await Cliente.findByPk(value);
            if (!cliente) throw new Error('El cliente especificado no existe.');
            return true;
        }),
    body('empleadoId')
        .optional()
        .isInt({ min: 1 }).withMessage('El ID del empleado debe ser un número entero.')
        .custom(async (value) => {
            const empleado = await Empleado.findByPk(value);
            if (!empleado) throw new Error('El empleado especificado no existe.');
            return true;
        }),
    body('modalidad')
        .optional()
        .isIn(MODALIDADES_VALIDAS).withMessage(`La modalidad debe ser una de: ${MODALIDADES_VALIDAS.join(', ')}`),
    body('Nota')
        .optional()
        .isString().withMessage('La nota debe ser texto.')
        .isLength({ max: 255 }).withMessage('La nota no puede exceder los 255 caracteres.'),
    body('detalles')
        .optional()
        .isArray({ min: 1 }).withMessage('El pedido debe contener al menos un producto en sus detalles.'),
    body('detalles.*.productoId')
        .optional()
        .notEmpty().withMessage('El ID del producto en los detalles es obligatorio si se proporciona el detalle.')
        .isInt({ min: 1 }).withMessage('El ID del producto debe ser un entero positivo.'),
    body('detalles.*.cantidad')
        .optional()
        .notEmpty().withMessage('La cantidad del producto es obligatoria si se proporciona el detalle.')
        .isInt({ min: 1 }).withMessage('La cantidad debe ser al menos 1.'),
    body('detalles.*.notas')
        .optional()
        .isString().withMessage('Las notas del detalle deben ser texto.')
        .isLength({ max: 255 }).withMessage('Las notas del detalle no pueden exceder los 255 caracteres.'),
    // Validaciones condicionales para modalidad 'ME' (Mesa) en actualización
    body('mesaId')
        .if(body('modalidad').equals('ME'))
        .notEmpty().withMessage('El ID de mesa es obligatorio para modalidad ME')
        .isInt({ min: 1 }).withMessage('El ID de mesa debe ser un número entero.')
        .custom(async (value) => {
            const mesa = await Mesa.findByPk(value);
            if (!mesa) throw new Error('La mesa especificada no existe.');
            return true;
        }),
    // Validaciones condicionales para modalidad 'DO' (Domicilio) en actualización
    body('direccion')
        .if(body('modalidad').equals('DO'))
        .notEmpty().withMessage('La dirección es obligatoria para modalidad DO.')
        .isString().withMessage('La dirección debe ser una cadena de texto.'),
    body('longitud')
        .if(body('modalidad').equals('DO'))
        .notEmpty().withMessage('La longitud es obligatoria para modalidad DO.')
        .isFloat().withMessage('La longitud debe ser un número decimal.'),
    body('latitud')
        .if(body('modalidad').equals('DO'))
        .notEmpty().withMessage('La latitud es obligatoria para modalidad DO.')
        .isFloat().withMessage('La latitud debe ser un número decimal.')
];

// Reglas de validación para la actualización del estado del pedido
const updateEstadoValidationRules = [
    body('estado')
        .notEmpty().withMessage('El estado es obligatorio.')
        .isIn(ESTADOS_VALIDOS).withMessage(`El estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}`)
];

/**
 * @swagger
 * tags:
 *   name: Pedidos
 *   description: Endpoints para la gestión completa de pedidos y sus detalles.
 */

/**
 * @swagger
 * /pedidos/listar:
 *   get:
 *     summary: Obtiene una lista de pedidos con filtros opcionales
 *     tags: [Pedidos]
 * 
 *     responses:
 *       200:
 *         description: Lista de pedidos obtenida correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/PedidoCompleto'
 *       500:
 *         description: Error en el servidor.
 */
router.get('/listar', queryValidationRules, handleValidationErrors, pedidosController.getPedidos);

/**
 * @swagger
 * /pedidos/listar/clienteid:
 *   get:
 *     summary: Obtiene la lista de pedidos por ID de cliente
 *     tags: [Pedidos]
 *     parameters:
 *       - in: query
 *         name: clienteId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del cliente para obtener los pedidos asociados
 *     responses:
 *       200:
 *         description: Lista de pedidos obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del pedido
 *                   fecha:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha y hora del pedido
 *                   estado:
 *                     type: string
 *                     description: Estado del pedido (e.g., "Pendiente", "Completado", "Cancelado")
 *                   notas:
 *                     type: string
 *                     description: Notas adicionales sobre el pedido
 *                   clienteId:
 *                     type: integer
 *                     description: ID del cliente asociado al pedido
 *                   empleadoId:
 *                     type: integer
 *                     description: ID del empleado asignado al pedido
 *                   detalles:
 *                     type: array
 *                     description: Detalles de los productos incluidos en el pedido
 *                     items:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           description: ID del detalle del pedido
 *                         cantidad:
 *                           type: integer
 *                           description: Cantidad del producto
 *                         precio:
 *                           type: number
 *                           format: float
 *                           description: Precio del producto
 *                         producto:
 *                           type: object
 *                           description: Información del producto
 *                           properties:
 *                             id:
 *                               type: integer
 *                               description: ID del producto
 *                             nombre:
 *                               type: string
 *                               description: Nombre del producto
 *                             descripcion:
 *                               type: string
 *                               description: Descripción del producto
 *                             precio:
 *                               type: number
 *                               format: float
 *                               description: Precio del producto
 *                             existencia:
 *                               type: integer
 *                               description: Existencia del producto
 *                             impuesto:
 *                               type: string
 *                               description: Impuesto aplicado al producto
 *       400:
 *         description: Solicitud incorrecta (por ejemplo, falta `clienteId`)
 *       500:
 *         description: Error interno del servidor
 */
router.get('/listar/clienteid', clienteIdValidation, pedidosController.getPedidoClienteId);

/**
 * @swagger
 * /pedidos/buscar:
 *   get:
 *     summary: Obtiene un pedido específico por su ID
 *     tags: [Pedidos]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pedido a obtener.
 *     responses:
 *       200:
 *         description: Pedido obtenido correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PedidoCompleto'
 *       400:
 *         description: Error de validación (por ejemplo, ID no válido).
 *       404:
 *         description: Pedido no encontrado.
 *       500:
 *         description: Error en el servidor.
 */
router.get('/buscar', pedidoIdValidation, handleValidationErrors, pedidosController.getPedidoById);

/**
 * @swagger
 * /pedidos/guardar:
 *   post:
 *     summary: Crea un nuevo pedido
 *     tags: [Pedidos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [clienteId, empleadoId, modalidad, detalles]
 *             properties:
 *               clienteId:
 *                 type: integer
 *                 example: 1
 *               empleadoId:
 *                 type: integer
 *                 example: 1
 *               modalidad:
 *                 type: string
 *                 enum: [ME, DO, LL]
 *                 example: "ME"
 *               tiempoEntrega:
 *                 type: integer
 *               mesaId:
 *                 type: integer
 *                 description: Requerido cuando modalidad es ME
 *                 example: 101
 *               direccion:
 *                 type: string
 *                 description: Requerido cuando modalidad es DO
 *                 example: "Av. Siempre Viva 742"
 *               longitud:
 *                 type: number
 *                 format: double
 *                 description: Requerido cuando modalidad es DO
 *                 example: -87.654321
 *               latitud:
 *                 type: number
 *                 format: double
 *                 description: Requerido cuando modalidad es DO
 *                 example: 14.987654
 *               Nota:
 *                 type: string
 *                 example: "Sin cebolla"
 *               detalles:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [productoId, cantidad]
 *                   properties:
 *                     productoId:
 *                       type: integer
 *                       example: 1
 *                     cantidad:
 *                       type: integer
 *                       example: 2
 *                     notas:
 *                       type: string
 *                       example: "Extra picante"
 *     responses:
 *       201:
 *         description: Pedido creado exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PedidoCompleto'
 *       400:
 *         description: Error de validación en los datos o stock insuficiente.
 *       404:
 *         description: Cliente, empleado, mesa o producto no encontrado.
 *       500:
 *         description: Error en el servidor.
 */
router.post('/guardar', createPedidoValidationRules, handleValidationErrors, pedidosController.createPedido);

/**
 * @swagger
 * /pedidos/editar:
 *   put:
 *     summary: Actualiza un pedido existente
 *     tags: [Pedidos]
 *     description: Reemplaza detalles del pedido. Se recomienda usar PATCH si solo se modifica el estado.
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pedido a actualizar.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               clienteId:
 *                 type: integer
 *                 example: 1
 *               empleadoId:
 *                 type: integer
 *                 example: 1
 *               modalidad:
 *                 type: string
 *                 enum: [ME, DO, LL]
 *                 example: "DO"
 *               tiempoEntrega:
 *                 type: integer
 *               mesaId:
 *                 type: integer
 *                 description: Requerido cuando modalidad es ME y se está actualizando la mesa
 *                 example: 102
 *               direccion:
 *                 type: string
 *                 description: Requerido cuando modalidad es DO y se está actualizando la dirección
 *                 example: "Calle Actualizada 456"
 *               longitud:
 *                 type: number
 *                 format: double
 *                 description: Requerido cuando modalidad es DO y se está actualizando la longitud
 *                 example: -88.123456
 *               latitud:
 *                 type: number
 *                 format: double
 *                 description: Requerido cuando modalidad es DO y se está actualizando la latitud
 *                 example: 15.654321
 *               Nota:
 *                 type: string
 *                 example: "Sin cebolla"
 *               detalles:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [productoId, cantidad]
 *                   properties:
 *                     productoId:
 *                       type: integer
 *                       example: 1
 *                     cantidad:
 *                       type: integer
 *                       example: 2
 *                     notas:
 *                       type: string
 *                       example: "Extra picante"
 *     responses:
 *       200:
 *         description: Pedido actualizado correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PedidoCompleto'
 *       400:
 *         description: Error de validación.
 *       404:
 *         description: Pedido o datos relacionados no encontrados.
 *       500:
 *         description: Error en el servidor.
 */
router.put(
    '/editar',
    [...pedidoIdValidation, ...updatePedidoBodyValidationRules],
    handleValidationErrors,
    pedidosController.updatePedido
  );
  

  
  /**
   * @swagger
   * /pedidos/eliminar:
   *   delete:
   *     summary: Elimina un pedido o lo anula si tiene detalles
   *     tags: [Pedidos]
   *     description: Si el pedido tiene detalles, su estado cambia a "Anulado". Si no tiene detalles, se elimina permanentemente.
   *     parameters:
   *       - in: query
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del pedido a eliminar o anular.
   *     responses:
   *       200:
   *         description: Pedido eliminado/anulado correctamente.
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "Pedido eliminado correctamente"
   *       404:
   *         description: Pedido no encontrado.
   *       500:
   *         description: Error en el servidor.
   */
  router.delete(
    '/eliminar',
    pedidoIdValidation,
    handleValidationErrors,
    pedidosController.deletePedido
  );

  /**
 * @swagger
 * /pedidos/listarEstado/clienteid:
 *   get:
 *     summary: Obtiene la lista de pedidos por ID de cliente
 *     tags: [Pedidos]
 *     parameters:
 *       - in: query
 *         name: clienteId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del cliente para obtener los pedidos asociados
 *     responses:
 *       200:
 *         description: Lista de pedidos obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del pedido
 *                   fecha:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha y hora del pedido
 *                   estado:
 *                     type: string
 *                     description: Estado del pedido (e.g., "Pendiente", "Completado", "Cancelado")
 *                   notas:
 *                     type: string
 *                     description: Notas adicionales sobre el pedido
 *                   clienteId:
 *                     type: integer
 *                     description: ID del cliente asociado al pedido
 *                   empleadoId:
 *                     type: integer
 *                     description: ID del empleado asignado al pedido
 *                   detalles:
 *                     type: array
 *                     description: Detalles de los productos incluidos en el pedido
 *                     items:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           description: ID del detalle del pedido
 *                         cantidad:
 *                           type: integer
 *                           description: Cantidad del producto
 *                         precio:
 *                           type: number
 *                           format: float
 *                           description: Precio del producto
 *                         producto:
 *                           type: object
 *                           description: Información del producto
 *                           properties:
 *                             id:
 *                               type: integer
 *                               description: ID del producto
 *                             nombre:
 *                               type: string
 *                               description: Nombre del producto
 *                             descripcion:
 *                               type: string
 *                               description: Descripción del producto
 *                             precio:
 *                               type: number
 *                               format: float
 *                               description: Precio del producto
 *                             existencia:
 *                               type: integer
 *                               description: Existencia del producto
 *                             impuesto:
 *                               type: string
 *                               description: Impuesto aplicado al producto
 *       400:
 *         description: Solicitud incorrecta (por ejemplo, falta `clienteId`)
 *       500:
 *         description: Error interno del servidor
 */
router.get('/listarEstado/clienteid', clienteIdValidation, pedidosController.getPedidoConteoClienteId);
/**
 * @swagger
 * /pedidos/listarEstado:
 *   get:
 *     summary: Obtiene la lista de pedidos por ID de empleado
 *     tags: [Pedidos]
 *     responses:
 *       200:
 *         description: Lista de pedidos obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del pedido
 *                   fecha:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha y hora del pedido
 *                   estado:
 *                     type: string
 *                     description: Estado del pedido (e.g., "Pendiente", "Completado", "Cancelado")
 *                   notas:
 *                     type: string
 *                     description: Notas adicionales sobre el pedido
 *                   clienteId:
 *                     type: integer
 *                     description: ID del cliente asociado al pedido
 *                   empleadoId:
 *                     type: integer
 *                     description: ID del empleado asignado al pedido
 *                   detalles:
 *                     type: array
 *                     description: Detalles de los productos incluidos en el pedido
 *                     items:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           description: ID del detalle del pedido
 *                         cantidad:
 *                           type: integer
 *                           description: Cantidad del producto
 *                         precio:
 *                           type: number
 *                           format: float
 *                           description: Precio del producto
 *                         producto:
 *                           type: object
 *                           description: Información del producto
 *                           properties:
 *                             id:
 *                               type: integer
 *                               description: ID del producto
 *                             nombre:
 *                               type: string
 *                               description: Nombre del producto
 *                             descripcion:
 *                               type: string
 *                               description: Descripción del producto
 *                             precio:
 *                               type: number
 *                               format: float
 *                               description: Precio del producto
 *                             existencia:
 *                               type: integer
 *                               description: Existencia del producto
 *                             impuesto:
 *                               type: string
 *                               description: Impuesto aplicado al producto
 *       400:
 *         description: Solicitud incorrecta (por ejemplo, falta `empleadoId`)
 *       500:
 *         description: Error interno del servidor
 */
router.get('/listarEstado',pedidosController.getPedidoConteoGeneral);

/**
 * @swagger
 * /pedidos/listarUsos/clienteid:
 *   get:
 *     summary: Obtiene la lista de pedidos por ID de cliente
 *     tags: [Pedidos]
 *     parameters:
 *       - in: query
 *         name: clienteId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del cliente para obtener los pedidos asociados
 *     responses:
 *       200:
 *         description: Lista de pedidos obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del pedido
 *                   fecha:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha y hora del pedido
 *                   estado:
 *                     type: string
 *                     description: Estado del pedido (e.g., "Pendiente", "Completado", "Cancelado")
 *                   notas:
 *                     type: string
 *                     description: Notas adicionales sobre el pedido
 *                   clienteId:
 *                     type: integer
 *                     description: ID del cliente asociado al pedido
 *                   empleadoId:
 *                     type: integer
 *                     description: ID del empleado asignado al pedido
 *                   detalles:
 *                     type: array
 *                     description: Detalles de los productos incluidos en el pedido
 *                     items:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           description: ID del detalle del pedido
 *                         cantidad:
 *                           type: integer
 *                           description: Cantidad del producto
 *                         precio:
 *                           type: number
 *                           format: float
 *                           description: Precio del producto
 *                         producto:
 *                           type: object
 *                           description: Información del producto
 *                           properties:
 *                             id:
 *                               type: integer
 *                               description: ID del producto
 *                             nombre:
 *                               type: string
 *                               description: Nombre del producto
 *                             descripcion:
 *                               type: string
 *                               description: Descripción del producto
 *                             precio:
 *                               type: number
 *                               format: float
 *                               description: Precio del producto
 *                             existencia:
 *                               type: integer
 *                               description: Existencia del producto
 *                             impuesto:
 *                               type: string
 *                               description: Impuesto aplicado al producto
 *       400:
 *         description: Solicitud incorrecta (por ejemplo, falta `clienteId`)
 *       500:
 *         description: Error interno del servidor
 */
  router.get('/listarUsos/clienteid', clienteIdValidation, pedidosController.getUsosPromociones);
  
  /**
 * @swagger
 * /pedidos/listarFiltro:
 *   get:
 *     summary: Obtiene la lista de pedidos filtrados por cliente, empleado y fechas
 *     tags: [Pedidos]
 *     parameters:
 *       - in: query
 *         name: clienteId
 *         required: false
 *         schema:
 *           type: integer
 *         description: ID del cliente para obtener los pedidos asociados
 *       - in: query
 *         name: empleadoId
 *         required: false
 *         schema:
 *           type: integer
 *         description: ID del empleado para filtrar los pedidos
 *       - in: query
 *         name: fechaInicio
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio para filtrar los pedidos
 *       - in: query
 *         name: fechaFin
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin para filtrar los pedidos
 *     responses:
 *       200:
 *         description: Lista de pedidos obtenida con éxito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: ID del pedido
 *                   fecha:
 *                     type: string
 *                     format: date-time
 *                     description: Fecha y hora del pedido
 *                   estado:
 *                     type: string
 *                     description: Estado del pedido (e.g., "Pendiente", "Completado", "Cancelado")
 *                   notas:
 *                     type: string
 *                     description: Notas adicionales sobre el pedido
 *                   clienteId:
 *                     type: integer
 *                     description: ID del cliente asociado al pedido
 *                   empleadoId:
 *                     type: integer
 *                     description: ID del empleado asignado al pedido
 *                   Cliente:
 *                     type: object
 *                     properties:
 *                       nombreCompleto:
 *                         type: string
 *                         description: Nombre completo del cliente
 *                       id:
 *                         type: integer
 *                         description: ID del cliente
 *                   Empleado:
 *                     type: object
 *                     properties:
 *                       nombreCompleto:
 *                         type: string
 *                         description: Nombre completo del empleado
 *                       id:
 *                         type: integer
 *                         description: ID del empleado
 *                   detalles:
 *                     type: array
 *                     description: Detalles de los productos incluidos en el pedido
 *                     items:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                           description: ID del detalle del pedido
 *                         cantidad:
 *                           type: integer
 *                           description: Cantidad del producto
 *                         precio:
 *                           type: number
 *                           format: float
 *                           description: Precio del producto
 *                         producto:
 *                           type: object
 *                           description: Información del producto
 *                           properties:
 *                             id:
 *                               type: integer
 *                               description: ID del producto
 *                             nombre:
 *                               type: string
 *                               description: Nombre del producto
 *                             descripcion:
 *                               type: string
 *                               description: Descripción del producto
 *                             precio:
 *                               type: number
 *                               format: float
 *                               description: Precio del producto
 *                             existencia:
 *                               type: integer
 *                               description: Existencia del producto
 *                             impuesto:
 *                               type: string
 *                               description: Impuesto aplicado al producto
 *       400:
 *         description: Solicitud incorrecta (por ejemplo, falta `clienteId` o parámetros inválidos)
 *       500:
 *         description: Error interno del servidor
 */

router.get('/listarFiltro', [
    query('clienteId')
        .optional()
        .isInt({ min: 1 })
        .withMessage('El clienteId debe ser un número entero positivo'),
    query('empleadoId')
        .optional()
        .isInt()
        .withMessage('El empleadoId debe ser un número entero'),
    query('fechaInicio')
        .optional()
        .isISO8601()
        .withMessage('La fecha de inicio debe estar en formato ISO8601 (YYYY-MM-DD)'),
    query('fechaFin')
        .optional()
        .isISO8601()
        .withMessage('La fecha de fin debe estar en formato ISO8601 (YYYY-MM-DD)'),
], pedidosController.getPedidosListarFiltros);
  
/**
 * @swagger
 * components:
 *   schemas:
 *     DetallePedidoCompleto:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         cantidad:
 *           type: integer
 *         precio:
 *           type: number
 *           format: float
 *         notas:
 *           type: string
 *         Producto:
 *           $ref: '#/components/schemas/Producto'
 *
 *     PedidoCompleto:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         fechahora:
 *           type: string
 *           format: date-time
 *         estado:
 *           type: string
 *           enum: [pedido, preparacion, listo, entregado, Anulado] # Añadir 'Anulado'
 *         modalidad:
 *           type: string
 *           enum: [ME, DO, LL]
 *         Nota:
 *           type: string
 *         clienteId:
 *           type: integer
 *         empleadoId:
 *           type: integer
 *         Cliente:
 *           $ref: '#/components/schemas/Cliente'
 *         Empleado:
 *           $ref: '#/components/schemas/Empleado'
 *         DetallePedidos:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/DetallePedidoCompleto'
 *         PedidoXMesa:
 *           type: object
 *           properties:
 *             mesaId:
 *               type: integer
 *             Mesa:
 *               $ref: '#/components/schemas/Mesa'
 *         DireccionPedido: # CAMBIADO DE PedidoXDomicilio A DireccionPedido
 *           $ref: '#/components/schemas/DireccionPedido' # Referencia al nuevo esquema de DireccionPedido
 *
 *     Mesa:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         nombre:
 *           type: string
 *
 *     Producto:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         nombre:
 *           type: string
 *         precio:
 *           type: number
 *
 *     Cliente:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         primerNombre:
 *           type: string
 *
 *     Empleado:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         primerNombre:
 *           type: string
 *
 *     DireccionPedido: # NUEVO ESQUEMA PARA DireccionPedido
 *       type: object
 *       required:
 *         - direccion
 *         - longitud
 *         - latitud
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         pedidoId:
 *           type: integer
 *           example: 1
 *         direccion:
 *           type: string
 *           example: "Calle Principal #123, Colonia Centro"
 *         longitud:
 *           type: number
 *           format: double
 *           example: -87.654321
 *         latitud:
 *           type: number
 *           format: double
 *           example: 14.098765
 */


module.exports = router;
