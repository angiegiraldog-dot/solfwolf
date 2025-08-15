/**
 * Configuración centralizada para el frontend de Softwolf
 */

const CONFIG = {
    // URLs de la API
    API: {
        BASE_URL: 'http://localhost:3001',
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
    
    // Configuración de autenticación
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
    }
};

// Función para obtener la URL completa de la API
function getApiUrl(endpoint = '') {
    return `${CONFIG.API.BASE_URL}/api/${CONFIG.API.VERSION}${endpoint}`;
}

// Función para obtener la URL del frontend
function getFrontendUrl(path = '') {
    return `${CONFIG.FRONTEND.BASE_URL}${path}`;
}

// Función para obtener la URL base de la API
function getApiBaseUrl() {
    return `${CONFIG.API.BASE_URL}/api/${CONFIG.API.VERSION}`;
}

// Exportar configuración globalmente
window.CONFIG = CONFIG;
window.getApiUrl = getApiUrl;
window.getFrontendUrl = getFrontendUrl;
window.getApiBaseUrl = getApiBaseUrl;

// Exportar para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONFIG, getApiUrl, getFrontendUrl, getApiBaseUrl };
}
