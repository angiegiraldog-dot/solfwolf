/**
 * Utilidades generales para Softwolf
 */

// Variables globales
const API_BASE_URL = window.getApiBaseUrl ? window.getApiBaseUrl() : 'http://localhost:3001/api/v1';
const TOKEN_KEY = 'softwolf_token';
const REFRESH_TOKEN_KEY = 'softwolf_refresh_token';

/**
 * Utilidades de almacenamiento local
 */
const Storage = {
    setToken(token) {
        localStorage.setItem(TOKEN_KEY, token);
    },
    
    getToken() {
        return localStorage.getItem(TOKEN_KEY);
    },
    
    setRefreshToken(token) {
        localStorage.setItem(REFRESH_TOKEN_KEY, token);
    },
    
    getRefreshToken() {
        return localStorage.getItem(REFRESH_TOKEN_KEY);
    },
    
    clearTokens() {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
    },
    
    setUser(user) {
        localStorage.setItem('softwolf_user', JSON.stringify(user));
    },
    
    getUser() {
        const user = localStorage.getItem('softwolf_user');
        return user ? JSON.parse(user) : null;
    },
    
    clearUser() {
        localStorage.removeItem('softwolf_user');
    }
};

/**
 * Utilidades de validación
 */
const Validation = {
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },
    
    isValidPassword(password) {
        return password && password.length >= 6;
    },
    
    isValidUsername(username) {
        return username && username.length >= 3;
    },
    
    isValidDocumentNumber(number) {
        return number && number.length >= 8;
    }
};

/**
 * Utilidades de fecha y hora
 */
const DateTime = {
    formatDate(date) {
        return new Intl.DateTimeFormat('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(date);
    },
    
    formatTime(date) {
        return new Intl.DateTimeFormat('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    },
    
    formatDateTime(date) {
        return new Intl.DateTimeFormat('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    },
    
    getCurrentTime() {
        return new Date();
    },
    
    isLate(arrivalTime) {
        const lateThreshold = new Date();
        lateThreshold.setHours(6, 14, 0, 0); // 6:14 AM
        return arrivalTime > lateThreshold;
    },
    
    isEarly(arrivalTime) {
        const earlyStart = new Date();
        earlyStart.setHours(5, 45, 0, 0); // 5:45 AM
        const earlyEnd = new Date();
        earlyEnd.setHours(6, 10, 0, 0); // 6:10 AM
        return arrivalTime >= earlyStart && arrivalTime <= earlyEnd;
    },
    
    isOnTime(arrivalTime) {
        const onTimeStart = new Date();
        onTimeStart.setHours(6, 10, 0, 0); // 6:10 AM
        const onTimeEnd = new Date();
        onTimeEnd.setHours(6, 14, 0, 0); // 6:14 AM
        return arrivalTime >= onTimeStart && arrivalTime <= onTimeEnd;
    }
};

/**
 * Utilidades de notificaciones
 */
const Notification = {
    show(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">&times;</button>
        `;
        
        document.body.appendChild(notification);
        
        // Animación de entrada
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        // Auto-remover
        setTimeout(() => {
            this.hide(notification);
        }, duration);
        
        // Cerrar manualmente
        notification.querySelector('.notification-close').addEventListener('click', () => {
            this.hide(notification);
        });
    },
    
    hide(notification) {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    },
    
    getIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    },
    
    success(message, duration) {
        this.show(message, 'success', duration);
    },
    
    error(message, duration) {
        this.show(message, 'error', duration);
    },
    
    warning(message, duration) {
        this.show(message, 'warning', duration);
    },
    
    info(message, duration) {
        this.show(message, 'info', duration);
    }
};

/**
 * Utilidades de navegación
 */
const Navigation = {
    redirectToDashboard(role) {
        const dashboards = {
            student: 'dashboard/student.html',
            admin: 'dashboard/admin.html',
            teacher: 'dashboard/teacher.html',
            guardian: 'dashboard/guardian.html',
            visitor: 'dashboard/visitor.html'
        };
        
        const dashboard = dashboards[role] || 'dashboard/student.html';
        window.location.href = dashboard;
    },
    
    redirectToLogin() {
        window.location.href = '../index.html';
    },
    
    redirectToForgotPassword() {
        window.location.href = '../forgot-password.html';
    }
};

/**
 * Utilidades de API
 */
const API = {
    async request(endpoint, options = {}) {
        const token = Storage.getToken();
        
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            }
        };
        
        const config = {
            ...defaultOptions,
            ...options,
            headers: {
                ...defaultOptions.headers,
                ...options.headers
            }
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            
            if (response.status === 401) {
                // Token expirado, intentar refresh
                const refreshed = await this.refreshToken();
                if (refreshed) {
                    // Reintentar la petición original
                    return this.request(endpoint, options);
                } else {
                    // Redirigir al login
                    Navigation.redirectToLogin();
                    return null;
                }
            }
            
            return response;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },
    
    async refreshToken() {
        const refreshToken = Storage.getRefreshToken();
        if (!refreshToken) return false;
        
        try {
            const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ refreshToken })
            });
            
            if (response.ok) {
                const data = await response.json();
                Storage.setToken(data.accessToken);
                Storage.setRefreshToken(data.refreshToken);
                return true;
            }
        } catch (error) {
            console.error('Refresh token error:', error);
        }
        
        return false;
    }
};

// Exportar utilidades globalmente
window.Storage = Storage;
window.Validation = Validation;
window.DateTime = DateTime;
window.Notification = Notification;
window.Navigation = Navigation;
window.API = API; 