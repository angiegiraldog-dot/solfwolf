// Configuración de la API
const API_BASE_URL = window.getApiBaseUrl ? window.getApiBaseUrl() : 'http://localhost:3001/api/v1';

// Clase para manejar las peticiones HTTP
class ApiService {
    constructor() {
        this.baseURL = API_BASE_URL;
    }

    // Método para hacer peticiones HTTP
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        // Configuración por defecto
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        // Agregar token de autorización si existe
        const token = localStorage.getItem('softwolf_access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        try {
            const response = await fetch(url, config);
            
            // Si la respuesta no es exitosa, manejar el error
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Método para renovar token automáticamente
    async refreshToken() {
        try {
            const refreshToken = localStorage.getItem('softwolf_refresh_token');
            if (!refreshToken) {
                throw new Error('No refresh token available');
            }

            const response = await this.request('/auth/refresh', {
                method: 'POST',
                body: JSON.stringify({ refreshToken })
            });

            if (response.success && response.accessToken) {
                localStorage.setItem('softwolf_access_token', response.accessToken);
                return response.accessToken;
            }
        } catch (error) {
            console.error('Error refreshing token:', error);
            // Si falla el refresh, limpiar tokens y redirigir al login
            this.logout();
            throw error;
        }
    }

    // Método para hacer peticiones con retry automático de token
    async authenticatedRequest(endpoint, options = {}) {
        try {
            return await this.request(endpoint, options);
        } catch (error) {
            if (error.message.includes('401') || error.message.includes('Token inválido')) {
                // Intentar renovar el token
                await this.refreshToken();
                // Reintentar la petición original
                return await this.request(endpoint, options);
            }
            throw error;
        }
    }

    // Método para logout
    logout() {
        localStorage.removeItem('softwolf_access_token');
        localStorage.removeItem('softwolf_refresh_token');
        localStorage.removeItem('softwolf_user');
        localStorage.removeItem('softwolf_login_time');
        window.location.href = '/index.html';
    }

    // ===== AUTHENTICATION ENDPOINTS =====

    // Login
    async login(username, password) {
        const response = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });

        if (response.success) {
            // Guardar tokens
            localStorage.setItem('softwolf_access_token', response.tokens.accessToken);
            localStorage.setItem('softwolf_refresh_token', response.tokens.refreshToken);
            localStorage.setItem('softwolf_user', JSON.stringify(response.user));
            localStorage.setItem('softwolf_login_time', Date.now().toString());
        }

        return response;
    }

    // Logout
    async logoutUser() {
        try {
            await this.authenticatedRequest('/auth/logout', {
                method: 'POST'
            });
        } catch (error) {
            console.error('Error en logout:', error);
        } finally {
            this.logout();
        }
    }

    // Obtener perfil del usuario
    async getProfile() {
        return await this.authenticatedRequest('/auth/me');
    }

    // ===== USERS ENDPOINTS =====

    // Obtener todos los usuarios (solo admin)
    async getAllUsers() {
        return await this.authenticatedRequest('/users');
    }

    // Obtener usuarios por rol
    async getUsersByRole(role) {
        return await this.authenticatedRequest(`/users/role/${role}`);
    }

    // Obtener usuario específico
    async getUserById(userId) {
        return await this.authenticatedRequest(`/users/${userId}`);
    }

    // Obtener estudiantes de un acudiente
    async getStudentsByGuardian(guardianId) {
        return await this.authenticatedRequest(`/users/students/guardian/${guardianId}`);
    }

    // Obtener acudiente de un estudiante
    async getGuardianByStudent(studentId) {
        return await this.authenticatedRequest(`/users/guardian/student/${studentId}`);
    }

    // ===== ATTENDANCE ENDPOINTS =====

    // Registrar entrada/salida
    async registerAttendance(studentId, action) {
        return await this.authenticatedRequest('/attendance/register', {
            method: 'POST',
            body: JSON.stringify({ studentId, action })
        });
    }

    // Obtener asistencia de hoy
    async getTodayAttendance() {
        return await this.authenticatedRequest('/attendance/today');
    }

    // Obtener asistencia de un estudiante
    async getStudentAttendance(studentId) {
        return await this.authenticatedRequest(`/attendance/student/${studentId}`);
    }

    // Obtener asistencia por grado
    async getAttendanceByGrade(grade) {
        return await this.authenticatedRequest(`/attendance/grade/${grade}`);
    }

    // Obtener estadísticas de asistencia
    async getAttendanceStatistics() {
        return await this.authenticatedRequest('/attendance/statistics');
    }

    // Obtener hora actual
    async getCurrentTime() {
        return await this.request('/attendance/current-time');
    }

    // ===== UTILITY METHODS =====

    // Verificar si el usuario está autenticado
    isAuthenticated() {
        const token = localStorage.getItem('softwolf_access_token');
        const user = localStorage.getItem('softwolf_user');
        return !!(token && user);
    }

    // Obtener usuario actual desde localStorage
    getCurrentUser() {
        const userStr = localStorage.getItem('softwolf_user');
        return userStr ? JSON.parse(userStr) : null;
    }

    // Obtener token actual
    getCurrentToken() {
        return localStorage.getItem('softwolf_access_token');
    }

    // Verificar si el token está próximo a expirar
    isTokenExpiringSoon() {
        const token = this.getCurrentToken();
        if (!token) return true;

        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const now = Math.floor(Date.now() / 1000);
            const timeUntilExpiry = payload.exp - now;
            
            // Si expira en menos de 5 minutos, renovar
            return timeUntilExpiry < 300;
        } catch (error) {
            return true;
        }
    }
}

// Crear instancia global del servicio de API
const api = new ApiService();

// Exportar para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
} 