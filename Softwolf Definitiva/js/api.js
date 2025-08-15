// API Service para Softwolf Frontend Standalone
// Funciona completamente sin backend - simula todas las respuestas

class ApiService {
    constructor() {
        this.isStandalone = window.isStandalone ? window.isStandalone() : true;
        console.log('🔓 API Service iniciado en modo standalone:', this.isStandalone);
    }

    // Método para simular peticiones HTTP
    async request(endpoint, options = {}) {
        // En modo standalone, simular respuesta
        if (this.isStandalone) {
            return this.simulateRequest(endpoint, options);
        }
        
        // Código original para cuando haya backend (no se ejecuta en standalone)
        const url = `${window.getApiBaseUrl ? window.getApiBaseUrl() : 'http://localhost:3000/api/v1'}${endpoint}`;
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        const token = localStorage.getItem('softwolf_access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        try {
            const response = await fetch(url, config);
            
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

    // Simular peticiones en modo standalone
    simulateRequest(endpoint, options = {}) {
        console.log('🎭 Simulando petición:', endpoint, options);
        
        // Simular delay de red
        return new Promise((resolve) => {
            setTimeout(() => {
                const response = this.getSimulatedResponse(endpoint, options);
                resolve(response);
            }, 500); // 500ms de delay simulado
        });
    }

    // Obtener respuesta simulada según el endpoint
    getSimulatedResponse(endpoint, options = {}) {
        const method = options.method || 'GET';
        
        switch (endpoint) {
            case '/auth/login':
                return this.simulateLogin(options.body);
            case '/auth/refresh':
                return this.simulateRefreshToken();
            case '/users':
                return this.simulateGetUsers();
            case '/attendance':
                return this.simulateGetAttendance();
            default:
                return { success: true, message: 'Endpoint simulado', data: {} };
        }
    }

    // Simular login
    simulateLogin(body) {
        try {
            const credentials = JSON.parse(body);
            const validation = window.validateDemoCredentials(credentials.username, credentials.password);
            
            if (validation.success) {
                // Simular token
                const token = 'demo_token_' + Date.now();
                const refreshToken = 'demo_refresh_' + Date.now();
                
                // Guardar en localStorage
                localStorage.setItem('softwolf_access_token', token);
                localStorage.setItem('softwolf_refresh_token', refreshToken);
                localStorage.setItem('softwolf_user', JSON.stringify(validation.user));
                localStorage.setItem('softwolf_login_time', Date.now().toString());
                
                return {
                    success: true,
                    message: 'Login exitoso',
                    accessToken: token,
                    refreshToken: refreshToken,
                    user: validation.user
                };
            } else {
                return {
                    success: false,
                    message: 'Credenciales inválidas'
                };
            }
        } catch (error) {
            return {
                success: false,
                message: 'Error en el formato de datos'
            };
        }
    }

    // Simular refresh token
    simulateRefreshToken() {
        const refreshToken = localStorage.getItem('softwolf_refresh_token');
        if (refreshToken) {
            const newToken = 'demo_token_' + Date.now();
            localStorage.setItem('softwolf_access_token', newToken);
            
            return {
                success: true,
                accessToken: newToken,
                message: 'Token renovado'
            };
        }
        
        return {
            success: false,
            message: 'Refresh token no válido'
        };
    }

    // Simular obtener usuarios
    simulateGetUsers() {
        const demoUsers = window.getDemoUsers ? window.getDemoUsers() : {};
        const users = Object.values(demoUsers).map(user => ({
            id: user.username,
            username: user.username,
            fullName: user.fullName,
            role: user.role,
            isActive: true,
            createdAt: new Date().toISOString()
        }));
        
        return {
            success: true,
            data: users,
            total: users.length,
            message: 'Usuarios obtenidos exitosamente'
        };
    }

    // Simular obtener asistencia
    simulateGetAttendance() {
        const attendance = [
            {
                id: '1',
                userId: 'student',
                date: new Date().toISOString(),
                entryTime: new Date().toISOString(),
                status: 'PRESENT',
                type: 'ENTRY'
            },
            {
                id: '2',
                userId: 'teacher',
                date: new Date().toISOString(),
                entryTime: new Date().toISOString(),
                status: 'ON_TIME',
                type: 'ENTRY'
            }
        ];
        
        return {
            success: true,
            data: attendance,
            total: attendance.length,
            message: 'Asistencia obtenida exitosamente'
        };
    }

    // Método para renovar token automáticamente (no se usa en standalone)
    async refreshToken() {
        if (this.isStandalone) {
            return this.simulateRefreshToken();
        }
        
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
                await this.refreshToken();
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
        return await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
    }

    // Logout
    async logoutEndpoint() {
        return await this.request('/auth/logout', {
            method: 'POST'
        });
    }

    // ===== USERS ENDPOINTS =====

    // Obtener usuarios
    async getUsers(params = {}) {
        return await this.authenticatedRequest('/users', {
            method: 'GET'
        });
    }

    // Obtener usuario por ID
    async getUserById(userId) {
        return await this.authenticatedRequest(`/users/${userId}`, {
            method: 'GET'
        });
    }

    // Crear usuario
    async createUser(userData) {
        return await this.authenticatedRequest('/users', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    // Actualizar usuario
    async updateUser(userId, userData) {
        return await this.authenticatedRequest(`/users/${userId}`, {
            method: 'PUT',
            body: JSON.stringify(userData)
        });
    }

    // Eliminar usuario
    async deleteUser(userId) {
        return await this.authenticatedRequest(`/users/${userId}`, {
            method: 'DELETE'
        });
    }

    // ===== ATTENDANCE ENDPOINTS =====

    // Obtener asistencia
    async getAttendance(params = {}) {
        return await this.authenticatedRequest('/attendance', {
            method: 'GET'
        });
    }

    // Registrar entrada
    async registerEntry(userId, data = {}) {
        return await this.authenticatedRequest('/attendance/entry', {
            method: 'POST',
            body: JSON.stringify({ userId, ...data })
        });
    }

    // Registrar salida
    async registerExit(userId, data = {}) {
        return await this.authenticatedRequest('/attendance/exit', {
            method: 'POST',
            body: JSON.stringify({ userId, ...data })
        });
    }

    // Obtener reportes de asistencia
    async getAttendanceReports(params = {}) {
        return await this.authenticatedRequest('/attendance/reports', {
            method: 'GET'
        });
    }
}

// Crear instancia global
const api = new ApiService();

// Exportar globalmente
window.api = api;

// Exportar para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ApiService, api };
} 