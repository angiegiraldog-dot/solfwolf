const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;

// MIME types para diferentes extensiones de archivo
const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.eot': 'application/vnd.ms-fontobject'
};

// Función para obtener el tipo MIME basado en la extensión del archivo
function getMimeType(filePath) {
    const extname = path.extname(filePath).toLowerCase();
    return mimeTypes[extname] || 'application/octet-stream';
}

// Función para servir archivos estáticos
function serveFile(filePath, res) {
    fs.readFile(filePath, (err, data) => {
        if (err) {
            // Si no existe, intentar con .html
            if (!filePath.endsWith('.html')) {
                const htmlPath = filePath + '.html';
                fs.readFile(htmlPath, (htmlErr, htmlData) => {
                    if (htmlErr) {
                        // Archivo no encontrado, mostrar 404 simple
                        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
                        res.end(`
                            <!DOCTYPE html>
                            <html lang="es">
                            <head>
                                <meta charset="UTF-8">
                                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                                <title>404 - Página no encontrada</title>
                                <style>
                                    body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                                    .error { color: #e74c3c; font-size: 72px; margin-bottom: 20px; }
                                    .message { color: #34495e; font-size: 18px; margin-bottom: 30px; }
                                    .back { color: #3498db; text-decoration: none; }
                                </style>
                            </head>
                            <body>
                                <div class="error">404</div>
                                <div class="message">Página no encontrada</div>
                                <a href="/" class="back">← Volver al inicio</a>
                            </body>
                            </html>
                        `);
                    } else {
                        const mimeType = getMimeType(htmlPath);
                        res.writeHead(200, { 
                            'Content-Type': mimeType + (mimeType.startsWith('text/') ? '; charset=utf-8' : ''),
                            'Access-Control-Allow-Origin': '*',
                            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                            'Access-Control-Allow-Headers': 'Content-Type, Authorization'
                        });
                        res.end(htmlData);
                    }
                });
            } else {
                // Archivo no encontrado, mostrar 404 simple
                res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(`
                    <!DOCTYPE html>
                    <html lang="es">
                    <head>
                        <meta charset="UTF-8">
                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                        <title>404 - Página no encontrada</title>
                        <style>
                            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                            .error { color: #e74c3c; font-size: 72px; margin-bottom: 20px; }
                            .message { color: #34495e; font-size: 18px; margin-bottom: 30px; }
                            .back { color: #3498db; text-decoration: none; }
                        </style>
                    </head>
                    <body>
                        <div class="error">404</div>
                        <div class="message">Página no encontrada</div>
                        <a href="/" class="back">← Volver al inicio</a>
                    </body>
                    </html>
                `);
            }
            return;
        }

        const mimeType = getMimeType(filePath);
        res.writeHead(200, { 
            'Content-Type': mimeType + (mimeType.startsWith('text/') ? '; charset=utf-8' : ''),
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            'Cache-Control': 'no-cache, no-store, must-revalidate'
        });
        res.end(data);
    });
}

// Crear servidor HTTP
const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url);
    let pathname = parsedUrl.pathname;

    // Log de la petición
    console.log(`${new Date().toISOString()} - ${req.method} ${pathname}`);

    // Manejar CORS preflight
    if (req.method === 'OPTIONS') {
        res.writeHead(200, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            'Access-Control-Max-Age': '86400'
        });
        res.end();
        return;
    }

    // Manejar la ruta raíz
    if (pathname === '/' || pathname === '/index.html') {
        pathname = '/index.html';
    }

    // Construir la ruta del archivo
    let filePath = path.join(ROOT_DIR, pathname);

    // Servir el archivo directamente sin validaciones adicionales
    serveFile(filePath, res);
});

// Iniciar el servidor
server.listen(PORT, () => {
    console.log('🚀 Servidor del frontend Softwolf iniciado correctamente!');
    console.log(`📁 Directorio raíz: ${ROOT_DIR}`);
    console.log(`🌐 Servidor disponible en: http://localhost:${PORT}`);
    console.log(`📱 Abre tu navegador y ve a: http://localhost:${PORT}`);
    console.log(`⏹️  Presiona Ctrl+C para detener el servidor`);
    console.log('');
    console.log('📋 Archivos disponibles:');
    console.log('   • / - Página principal (index.html)');
    console.log('   • /welcome.html - Página de bienvenida');
    console.log('   • /forgot-password.html - Recuperar contraseña');
    console.log('   • /dashboard/ - Dashboards por rol');
    console.log('');
    console.log('🔓 Servidor configurado sin restricciones de seguridad');
    console.log('⚠️  Solo para uso en desarrollo local');
});

// Manejar señales de terminación
process.on('SIGINT', () => {
    console.log('\n🛑 Deteniendo servidor...');
    server.close(() => {
        console.log('✅ Servidor detenido correctamente');
        process.exit(0);
    });
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Deteniendo servidor...');
    server.close(() => {
        console.log('✅ Servidor detenido correctamente');
        process.exit(0);
    });
});
