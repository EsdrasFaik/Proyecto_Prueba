const corsOptions = {
    origin: function (origin, callback) {
        // Permitir solicitudes sin origen (como Postman o Apps móviles)
        if (!origin) return callback(null, true);
        
        // En desarrollo, permitimos cualquier origen que nos llame.
        // En producción, aquí pondrías un array: ['https://midominio.com']
        return callback(null, true);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
    credentials: true, // Permite cookies y headers de autorización
    optionsSuccessStatus: 200
};

module.exports = corsOptions;