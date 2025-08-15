/**
 * Configuración centralizada para el frontend de Softwolf (Standalone)
 * Funciona completamente sin backend - solo frontend local
 */

const CONFIG = {
    // Modo standalone (sin backend)
    STANDALONE: true,
    
    // URLs simuladas (no se usan realmente)
    API: {
        BASE_URL: 'http://localhost:3000',
        VERSION: 'v1',
        ENDPOINTS: {
            AUTH: '/auth',
            USERS: '/users',
            ATTENDANCE: '/attendance'
        }
    },
    
    // Configuración del frontend
    FRONTEND: {
        PORT: 3000,
        BASE_URL: 'http://localhost:3000'
    },
    
    // Configuración de autenticación (simulada)
    AUTH: {
        TOKEN_KEY: 'softwolf_token',
        REFRESH_TOKEN_KEY: 'softwolf_refresh_token',
        USER_KEY: 'softwolf_user',
        TOKEN_EXPIRY: 15 * 60 * 1000, // 15 minutos en milisegundos
        REFRESH_TOKEN_EXPIRY: 7 * 24 * 60 * 60 * 1000 // 7 días en milisegundos
    },
    
    // Configuración de la interfaz
    UI: {
        THEME: 'light', // 'light' o 'dark'
        LANGUAGE: 'es', // 'es' para español
        ANIMATIONS: true,
        NOTIFICATIONS: {
            DURATION: 5000, // 5 segundos
            POSITION: 'top-right'
        }
    },
    
    // Configuración de paginación
    PAGINATION: {
        DEFAULT_PAGE_SIZE: 10,
        MAX_PAGE_SIZE: 100
    },
    
    // Usuarios de prueba para desarrollo
    DEMO_USERS: {
        admin: {
            username: 'admin',
            password: 'admin123',
            role: 'admin',
            fullName: 'Administrador del Sistema',
            firstName: 'Administrador',
            lastName: 'Sistema'
        },
        teacher: {
            username: 'teacher',
            password: 'teacher123',
            role: 'teacher',
            fullName: 'María García',
            firstName: 'María',
            lastName: 'García'
        },
        student: {
            username: 'student',
            password: 'student123',
            role: 'student',
            fullName: 'Juan Pérez',
            firstName: 'Juan',
            lastName: 'Pérez'
        },
        guardian: {
            username: 'guardian',
            password: 'guardian123',
            role: 'guardian',
            fullName: 'Ana López',
            firstName: 'Ana',
            lastName: 'López'
        },
        visitor: {
            username: 'visitor',
            password: 'visitor123',
            role: 'visitor',
            fullName: 'Carlos Ruiz',
            firstName: 'Carlos',
            lastName: 'Ruiz'
        }
    }
};

// Función para obtener la URL completa de la API (no se usa en standalone)
function getApiUrl(endpoint = '') {
    return `${CONFIG.API.BASE_URL}/api/${CONFIG.API.VERSION}${endpoint}`;
}

// Función para obtener la URL del frontend
function getFrontendUrl(path = '') {
    return `${CONFIG.FRONTEND.BASE_URL}${path}`;
}

// Función para obtener la URL base de la API (no se usa en standalone)
function getApiBaseUrl() {
    return `${CONFIG.API.BASE_URL}/api/${CONFIG.API.VERSION}`;
}

// Función para verificar si estamos en modo standalone
function isStandalone() {
    return CONFIG.STANDALONE === true;
}

// Función para obtener usuarios de prueba
function getDemoUsers() {
    return CONFIG.DEMO_USERS;
}

// Función para validar credenciales de prueba
function validateDemoCredentials(username, password) {
    const users = CONFIG.DEMO_USERS;
    if (users[username] && users[username].password === password) {
        return {
            success: true,
            user: users[username],
            message: 'Login exitoso'
        };
    }
    return {
        success: false,
        message: 'Credenciales inválidas'
    };
}

// Exportar configuración globalmente
window.CONFIG = CONFIG;
window.getApiUrl = getApiUrl;
window.getFrontendUrl = getFrontendUrl;
window.getApiBaseUrl = getApiBaseUrl;
window.isStandalone = isStandalone;
window.getDemoUsers = getDemoUsers;
window.validateDemoCredentials = validateDemoCredentials;

// Exportar para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { 
        CONFIG, 
        getApiUrl, 
        getFrontendUrl, 
        getApiBaseUrl, 
        isStandalone, 
        getDemoUsers, 
        validateDemoCredentials 
    };
}
