/**
 * Utilidades para Softwolf Frontend Standalone
 * Funciona completamente sin backend - solo frontend local
 */

// Variables globales (no se usan en standalone)
const API_BASE_URL = window.getApiBaseUrl ? window.getApiBaseUrl() : 'http://localhost:3000/api/v1';
const TOKEN_KEY = 'softwolf_token';
const REFRESH_TOKEN_KEY = 'softwolf_refresh_token';

// Clase para manejar notificaciones
class NotificationManager {
    constructor() {
        this.container = this.createContainer();
        this.notifications = [];
    }

    // Crear contenedor de notificaciones
    createContainer() {
        const container = document.createElement('div');
        container.id = 'notification-container';
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            max-width: 400px;
        `;
        document.body.appendChild(container);
        return container;
    }

    // Mostrar notificación
    show(message, type = 'info', duration = 5000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            background: ${this.getTypeColor(type)};
            color: white;
            padding: 15px 20px;
            margin-bottom: 10px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            transform: translateX(100%);
            transition: transform 0.3s ease;
            font-family: Arial, sans-serif;
            font-size: 14px;
            max-width: 100%;
            word-wrap: break-word;
        `;
        
        notification.textContent = message;
        
        this.container.appendChild(notification);
        
        // Animar entrada
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Auto-remover
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, duration);
        
        return notification;
    }

    // Obtener color según tipo
    getTypeColor(type) {
        const colors = {
            success: '#4CAF50',
            error: '#F44336',
            warning: '#FF9800',
            info: '#2196F3'
        };
        return colors[type] || colors.info;
    }

    // Métodos de conveniencia
    success(message, duration) {
        return this.show(message, 'success', duration);
    }

    error(message, duration) {
        return this.show(message, 'error', duration);
    }

    warning(message, duration) {
        return this.show(message, 'warning', duration);
    }

    info(message, duration) {
        return this.show(message, 'info', duration);
    }
}

// Clase para manejar validaciones
class ValidationManager {
    // Validar email
    static isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Validar contraseña
    static isValidPassword(password) {
        return password.length >= 6;
    }

    // Validar nombre
    static isValidName(name) {
        return name.length >= 2 && /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(name);
    }

    // Validar documento
    static isValidDocument(doc) {
        return doc.length >= 5 && /^[0-9]+$/.test(doc);
    }

    // Validar teléfono
    static isValidPhone(phone) {
        return /^[0-9+\-\s()]+$/.test(phone);
    }
}

// Clase para manejar el almacenamiento local
class StorageManager {
    // Guardar datos
    static set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Error guardando en localStorage:', error);
            return false;
        }
    }

    // Obtener datos
    static get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Error obteniendo de localStorage:', error);
            return defaultValue;
        }
    }

    // Remover datos
    static remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removiendo de localStorage:', error);
            return false;
        }
    }

    // Limpiar todo
    static clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Error limpiando localStorage:', error);
            return false;
        }
    }

    // Verificar si existe
    static exists(key) {
        return localStorage.getItem(key) !== null;
    }
}

// Clase para manejar la autenticación local
class AuthManager {
    // Verificar si está autenticado
    static isAuthenticated() {
        const token = localStorage.getItem('softwolf_access_token');
        const user = localStorage.getItem('softwolf_user');
        return !!(token && user);
    }

    // Obtener usuario actual
    static getCurrentUser() {
        const userStr = localStorage.getItem('softwolf_user');
        return userStr ? JSON.parse(userStr) : null;
    }

    // Obtener rol del usuario
    static getUserRole() {
        const user = this.getCurrentUser();
        return user ? user.role : null;
    }

    // Verificar si tiene rol específico
    static hasRole(role) {
        const userRole = this.getUserRole();
        return userRole === role;
    }

    // Verificar si tiene alguno de los roles
    static hasAnyRole(roles) {
        const userRole = this.getUserRole();
        return roles.includes(userRole);
    }

    // Cerrar sesión
    static logout() {
        localStorage.removeItem('softwolf_access_token');
        localStorage.removeItem('softwolf_refresh_token');
        localStorage.removeItem('softwolf_user');
        localStorage.removeItem('softwolf_login_time');
        window.location.href = '/index.html';
    }
}

// Clase para manejar la navegación
class NavigationManager {
    // Navegar a dashboard según rol
    static navigateToDashboard(role = null) {
        const userRole = role || AuthManager.getUserRole();
        const dashboards = {
            admin: '/dashboard/admin.html',
            teacher: '/dashboard/teacher.html',
            student: '/dashboard/student.html',
            guardian: '/dashboard/guardian.html',
            visitor: '/dashboard/visitor.html'
        };
        
        const dashboard = dashboards[userRole] || '/dashboard/student.html';
        window.location.href = dashboard;
    }

    // Navegar a página específica
    static navigateTo(page) {
        window.location.href = page;
    }

    // Navegar hacia atrás
    static goBack() {
        window.history.back();
    }

    // Recargar página
    static reload() {
        window.location.reload();
    }
}

// Clase para manejar fechas y tiempos
class DateTimeManager {
    // Formatear fecha
    static formatDate(date, format = 'long') {
        const d = new Date(date);
        const options = {
            short: { year: 'numeric', month: '2-digit', day: '2-digit' },
            long: { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' },
            time: { hour: '2-digit', minute: '2-digit', second: '2-digit' }
        };
        
        return new Intl.DateTimeFormat('es-ES', options[format] || options.long).format(d);
    }

    // Formatear tiempo
    static formatTime(date) {
        return this.formatDate(date, 'time');
    }

    // Obtener fecha actual
    static getCurrentDate() {
        return new Date();
    }

    // Obtener tiempo actual
    static getCurrentTime() {
        return new Date().toTimeString().split(' ')[0];
    }

    // Calcular diferencia entre fechas
    static getTimeDifference(date1, date2) {
        const diff = Math.abs(new Date(date1) - new Date(date2));
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        if (days > 0) return `${days} día(s)`;
        if (hours > 0) return `${hours} hora(s)`;
        if (minutes > 0) return `${minutes} minuto(s)`;
        return 'Menos de 1 minuto';
    }
}

// Clase para manejar datos simulados
class MockDataManager {
    // Generar datos de asistencia simulados
    static generateAttendanceData(days = 7) {
        const data = [];
        const now = new Date();
        
        for (let i = 0; i < days; i++) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            
            data.push({
                id: `att_${i}`,
                date: date.toISOString(),
                present: Math.floor(Math.random() * 50) + 30,
                absent: Math.floor(Math.random() * 20) + 5,
                late: Math.floor(Math.random() * 10) + 2,
                total: 0
            });
            
            data[i].total = data[i].present + data[i].absent + data[i].late;
        }
        
        return data;
    }

    // Generar datos de usuarios simulados
    static generateUsersData(count = 10) {
        const roles = ['student', 'teacher', 'guardian', 'admin'];
        const data = [];
        
        for (let i = 0; i < count; i++) {
            data.push({
                id: `user_${i}`,
                username: `user${i}`,
                fullName: `Usuario ${i}`,
                role: roles[Math.floor(Math.random() * roles.length)],
                isActive: Math.random() > 0.1,
                createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString()
            });
        }
        
        return data;
    }
}

// Crear instancias globales
const notifications = new NotificationManager();

// Exportar globalmente
window.notifications = notifications;
window.ValidationManager = ValidationManager;
window.StorageManager = StorageManager;
window.AuthManager = AuthManager;
window.NavigationManager = NavigationManager;
window.DateTimeManager = DateTimeManager;
window.MockDataManager = MockDataManager;

// Exportar para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        NotificationManager,
        ValidationManager,
        StorageManager,
        AuthManager,
        NavigationManager,
        DateTimeManager,
        MockDataManager,
        notifications
    };
} 