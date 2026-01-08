const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const app = require('./app');

const PORT = process.env.PORT || 3000;
const SSL_PORT = process.env.PORT_SSL || 3443;

// Función para intentar levantar servidor HTTPS
const startServer = () => {
    let httpsOptions = null;

    try {
        // Intentamos leer los certificados si existen
        httpsOptions = {
            key: fs.readFileSync(path.join(__dirname, 'certificados', 'key.pem')),
            cert: fs.readFileSync(path.join(__dirname, 'certificados', 'cert.pem'))
        };
        console.log('🔒 Certificados SSL encontrados.');
    } catch (error) {
        console.log('⚠️  No se encontraron certificados SSL (key.pem/cert.pem). Se usará solo HTTP.');
    }

    // 1. Servidor HTTP (Siempre activo, útil para redirigir o desarrollo)
    const httpServer = http.createServer(app);
    httpServer.listen(PORT, () => {
        console.log(`🚀 Servidor HTTP corriendo en http://localhost:${PORT}`);
        console.log(`📄 Documentación disponible en http://localhost:${PORT}/api-docs`);
    });

    // 2. Servidor HTTPS (Solo si se encontraron los certificados)
    if (httpsOptions) {
        const httpsServer = https.createServer(httpsOptions, app);
        httpsServer.listen(SSL_PORT, () => {
            console.log(`🔒 Servidor HTTPS corriendo en https://localhost:${SSL_PORT}`);
        });
    }
};

startServer();