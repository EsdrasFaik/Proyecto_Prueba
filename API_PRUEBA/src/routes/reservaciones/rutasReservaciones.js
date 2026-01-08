const { Router } = require('express');
const router = Router();
const { body, query, param } = require('express-validator');
const { validationResult } = require('express-validator');

// Controlador y models para validación
const reservacionController = require('../../controllers/reservaciones/controladorReservacion');
const Reservacion = require('../../models/reservaciones/reservacion');
const Cliente = require('../../models/clientes/cliente');
const Mesa = require('../../models/zonas/mesaZona');

// Estados válidos para las reservaciones
const ESTADOS_VALIDOS = ['pendiente', 'confirmada', 'cancelada', 'finalizada'];

// Middleware para manejar los resultados de la validación
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array().map(err => err.msg) });
    }
    next();
};

// Reglas de validación para el ID de la reservación en los parámetros de la URL
const reservacionIdValidation = [
    query('id')
        .notEmpty().withMessage('El ID de la reservación es obligatorio.')
        .isInt({ min: 1 }).withMessage('El ID debe ser un número entero positivo.')
        .custom(async (value) => {
            const reservacion = await Reservacion.findByPk(value);
            if (!reservacion) {
                throw new Error('Reservación no encontrada.');
            }
            return true;
        })
];

// Reglas de validación para la consulta de reservaciones (filtros)
const queryValidationRules = [
    query('estado')
        .optional()
        .isIn(ESTADOS_VALIDOS).withMessage(`El estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}`),
    query('fechaInicio')
        .optional()
        .isDate().withMessage('La fecha de inicio debe tener un formato válido (YYYY-MM-DD).'),
    query('fechaFin')
        .optional()
        .isDate().withMessage('La fecha de fin debe tener un formato válido (YYYY-MM-DD).'),
    query('clienteId')
        .optional()
        .isInt({ min: 1 }).withMessage('El ID de cliente debe ser un entero positivo.')
];

// Reglas de validación para la creación de reservaciones
const createReservacionValidationRules = [
    body('clienteId')
        .notEmpty().withMessage('El ID del cliente es obligatorio.')
        .isInt({ min: 1 }).withMessage('El ID del cliente debe ser un número entero.')
        .custom(async (value) => {
            const cliente = await Cliente.findByPk(value);
            if (!cliente) throw new Error('El cliente especificado no existe.');
            return true;
        }),
    body('fecha')
        .notEmpty().withMessage('La fecha es obligatoria.')
        .isDate().withMessage('El formato de la fecha debe ser YYYY-MM-DD.'),
        body('hora_fin')
        .optional({ nullable: true, checkFalsy: true })
        .matches(/^([01]\d|2[0-3]):([0-5]\d)$/) 
        .withMessage('Hora de fin no válida (formato HH:MM)'),
      
          body('hora_inicio')
              .optional({ nullable: true, checkFalsy: true })
              .custom((value, { req }) => {
                  if (value && req.body.hora_fin && value > req.body.hora_fin) {
                      throw new Error('La hora de inicio no puede ser mayor a la hora de fin');
                  }
                  return true;
              }),
    body('mesas')
        .isArray({ min: 1 }).withMessage('Se debe proporcionar un arreglo con al menos una mesa.'),
    body('mesas.*')
        .isInt({ min: 1 }).withMessage('Cada ID de mesa debe ser un entero positivo.')
        .custom(async (mesaId) => {
            const mesa = await Mesa.findByPk(mesaId);
            if (!mesa) throw new Error(`La mesa con ID ${mesaId} no existe.`);
            return true;
        })
];

// Reglas de validación para la actualización del estado
const updateEstadoValidationRules = [
    body('estado')
        .notEmpty().withMessage('El estado es obligatorio.')
        .isIn(ESTADOS_VALIDOS).withMessage(`El estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}`)
];

/**
 * @swagger
 * tags:
 *   name: Reservaciones
 *   description: Endpoints para la gestión de reservaciones de mesas.
 */

/**
 * @swagger
 * /reservaciones/listar:
 *   get:
 *     summary: Obtiene una lista de reservaciones con filtros opcionales.
 *     tags: [Reservaciones]
 *     parameters:
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *           enum: [pendiente, confirmada, cancelada, finalizada]
 *         description: Filtrar por estado de la reservación.
 *       - in: query
 *         name: fechaInicio
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar desde una fecha (YYYY-MM-DD).
 *       - in: query
 *         name: fechaFin
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar hasta una fecha (YYYY-MM-DD).
 *       - in: query
 *         name: clienteId
 *         schema:
 *           type: integer
 *         description: Filtrar por ID de cliente.
 *     responses:
 *       200:
 *         description: Lista de reservaciones obtenida.
 *       500:
 *         description: Error en el servidor.
 */
router.get('/listar',
    queryValidationRules,
    handleValidationErrors,
    reservacionController.getReservaciones
);

/**
 * @swagger
 * /reservaciones/buscar:
 *   get:
 *     summary: Obtiene una reservación específica por su ID.
 *     tags: [Reservaciones]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reservación a obtener.
 *     responses:
 *       200:
 *         description: Reservación obtenida correctamente.
 *       404:
 *         description: Reservación no encontrada.
 *       500:
 *         description: Error en el servidor.
 */
router.get('/buscar',
    reservacionIdValidation,
    handleValidationErrors,
    reservacionController.getReservacionById
);


/**
 * @swagger
 * /reservaciones/buscarcliente:
 *   get:
 *     summary: Obtiene una reservación específica por ID de cliente.
 *     tags: [Reservaciones]
 *     parameters:
 *       - in: query
 *         name: clienteId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reservación a obtener por cliente.
 *     responses:
 *       200:
 *         description: Reservación obtenida correctamente.
 *       404:
 *         description: cliente no encontrado.
 *       500:
 *         description: Error en el servidor.
 */
router.get('/buscarcliente',
    handleValidationErrors,
    reservacionController.getReservacionesByCliente
);

/**
 * @swagger
 * /reservaciones/listarEstado/cliente:
 *   get:
 *     summary: Obtiene el conteo de reservaciones por estado para un cliente específico
 *     tags: [Reservaciones]
 *     parameters:
 *       - in: query
 *         name: clienteId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del cliente para obtener el conteo de reservaciones
 *     responses:
 *       200:
 *         description: Conteo de reservaciones por estado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 pendiente:
 *                   type: integer
 *                   description: Cantidad de reservaciones pendientes
 *                 confirmada:
 *                   type: integer
 *                   description: Cantidad de reservaciones confirmadas
 *                 cancelada:
 *                   type: integer
 *                   description: Cantidad de reservaciones canceladas
 *                 finalizada:
 *                   type: integer
 *                   description: Cantidad de reservaciones finalizadas
 *       400:
 *         description: Solicitud incorrecta (por ejemplo, falta clienteId)
 *       500:
 *         description: Error interno del servidor
 */
router.get('/listarEstado/cliente', reservacionController.getReservacionConteoPorCliente);

/**
 * @swagger
 * /reservaciones/listarEstado:
 *   get:
 *     summary: Obtiene el conteo general de reservaciones por estado
 *     tags: [Reservaciones]
 *     responses:
 *       200:
 *         description: Conteo general de reservaciones por estado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 pendiente:
 *                   type: integer
 *                   description: Cantidad total de reservaciones pendientes
 *                 confirmada:
 *                   type: integer
 *                   description: Cantidad total de reservaciones confirmadas
 *                 cancelada:
 *                   type: integer
 *                   description: Cantidad total de reservaciones canceladas
 *                 finalizada:
 *                   type: integer
 *                   description: Cantidad total de reservaciones finalizadas
 *       500:
 *         description: Error interno del servidor
 */
router.get('/listarEstado', reservacionController.getReservacionConteoGeneral);


/**
 * @swagger
 * /reservaciones/guardar:
 *   post:
 *     summary: Crea una nueva reservación.
 *     tags: [Reservaciones]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [clienteId, fecha, hora_inicio, hora_fin, mesas]
 *             properties:
 *               clienteId:
 *                 type: integer
 *                 example: 1
 *               fecha:
 *                 type: string
 *                 format: date
 *                 example: "2025-12-24"
 *               hora_inicio:
 *                 type: string
 *                 example: "19:30"
 *               hora_fin:
 *                 type: string
 *                 example: "21:00"
 *               mesas:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 example: [1, 5, 12]
 *     responses:
 *       201:
 *         description: Reservación creada exitosamente.
 *       400:
 *         description: Error de validación en los datos.
 *       404:
 *         description: Cliente o alguna de las mesas no encontrada.
 *       409:
 *         description: Conflicto, una o más mesas ya están reservadas en ese horario.
 *       500:
 *         description: Error en el servidor.
 */
router.post('/guardar',
    createReservacionValidationRules,
    handleValidationErrors,
    reservacionController.createReservacion
);

/**
 * @swagger
 * /reservaciones/editar:
 *   put:
 *     summary: Actualiza una reservación existente.
 *     tags: [Reservaciones]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reservación a actualizar.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               clienteId:
 *                 type: integer
 *               fecha:
 *                 type: string
 *                 format: date
 *               hora_inicio:
 *                 type: string
 *               hora_fin:
 *                 type: string
 *               estado:
 *                 type: string
 *                 enum: [pendiente, confirmada, cancelada, finalizada]
 *               mesas:
 *                 type: array
 *                 items:
 *                   type: integer
 *     responses:
 *       200:
 *         description: Reservación actualizada correctamente.
 *       404:
 *         description: Reservación no encontrada.
 *       409:
 *         description: Conflicto de horario con otra reservación.
 *       500:
 *         description: Error en el servidor.
 */
router.put('/editar',
    reservacionIdValidation,
    handleValidationErrors,
    reservacionController.updateReservacion
);

/**
 * @swagger
 * /reservaciones/estado:
 *   patch:
 *     summary: Actualiza solo el estado de una reservación.
 *     tags: [Reservaciones]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reservación.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               estado:
 *                 type: string
 *                 enum: [pendiente, confirmada, cancelada, finalizada]
 *                 example: cancelada
 *     responses:
 *       200:
 *         description: Estado actualizado correctamente.
 *       404:
 *         description: Reservación no encontrada.
 *       500:
 *         description: Error en el servidor.
 */
router.patch('/estado',
    [...reservacionIdValidation, ...updateEstadoValidationRules],
    handleValidationErrors,
    reservacionController.updateReservacion
);

/**
 * @swagger
 * /reservaciones/eliminar:
 *   delete:
 *     summary: Cancela una reservación (cambia su estado a 'cancelada').
 *     tags: [Reservaciones]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la reservación a cancelar.
 *     responses:
 *       200:
 *         description: Reservación cancelada correctamente.
 *       404:
 *         description: Reservación no encontrada.
 *       500:
 *         description: Error en el servidor.
 */
router.delete('/eliminar',
    reservacionIdValidation,
    handleValidationErrors,
    reservacionController.cancelarReservacion
);

module.exports = router;