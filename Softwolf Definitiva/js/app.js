/**
 * Aplicación principal de Softwolf
 */

class SoftwolfApp {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        this.init();
    }
    
    init() {
        this.checkAuthentication();
        this.setupEventListeners();
        this.loadUserData();
    }
    
    checkAuthentication() {
        const token = Storage.getToken();
        const user = Storage.getUser();
        
        if (token && user) {
            this.isAuthenticated = true;
            this.currentUser = user;
            this.updateUI();
        } else {
            this.isAuthenticated = false;
            this.currentUser = null;
        }
    }
    
    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
        
        // Password toggle
        const togglePassword = document.querySelector('.toggle-password');
        if (togglePassword) {
            togglePassword.addEventListener('click', () => this.togglePasswordVisibility());
        }
        
        // Forgot password
        const forgotPasswordBtn = document.getElementById('forgotPassword');
        if (forgotPasswordBtn) {
            forgotPasswordBtn.addEventListener('click', () => this.showForgotPasswordModal());
        }
        
        // Modal close
        const closeModal = document.querySelector('.close-modal');
        if (closeModal) {
            closeModal.addEventListener('click', () => this.hideForgotPasswordModal());
        }
        
        // Cancel recovery
        const cancelRecovery = document.getElementById('cancelRecovery');
        if (cancelRecovery) {
            cancelRecovery.addEventListener('click', () => this.hideForgotPasswordModal());
        }
        
        // Forgot password form
        const forgotPasswordForm = document.getElementById('forgotPasswordForm');
        if (forgotPasswordForm) {
            forgotPasswordForm.addEventListener('submit', (e) => this.handleForgotPassword(e));
        }
        
        // Logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }
        
        // Profile button
        const profileBtn = document.getElementById('profileBtn');
        if (profileBtn) {
            profileBtn.addEventListener('click', () => this.showProfileModal());
        }
        
        // Dashboard action buttons
        this.setupDashboardActions();
    }
    
    setupDashboardActions() {
        // Add Student
        const addStudentBtn = document.getElementById('addStudentBtn');
        if (addStudentBtn) {
            addStudentBtn.addEventListener('click', () => this.showAddStudentModal());
        }
        
        // Add Guardian
        const addGuardianBtn = document.getElementById('addGuardianBtn');
        if (addGuardianBtn) {
            addGuardianBtn.addEventListener('click', () => this.showAddGuardianModal());
        }
        
        // Add Teacher
        const addTeacherBtn = document.getElementById('addTeacherBtn');
        if (addTeacherBtn) {
            addTeacherBtn.addEventListener('click', () => this.showAddTeacherModal());
        }
        
        // Add Visitor
        const addVisitorBtn = document.getElementById('addVisitorBtn');
        if (addVisitorBtn) {
            addVisitorBtn.addEventListener('click', () => this.showAddVisitorModal());
        }
        
        // QR Scanner
        const qrScannerBtn = document.getElementById('qrScannerBtn');
        if (qrScannerBtn) {
            qrScannerBtn.addEventListener('click', () => this.startQRScanner());
        }
        
        // Fingerprint Scanner
        const fingerprintBtn = document.getElementById('fingerprintBtn');
        if (fingerprintBtn) {
            fingerprintBtn.addEventListener('click', () => this.startFingerprintScanner());
        }
    }
    
    async handleLogin(event) {
        event.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        
        // Validación básica
        if (!Validation.isValidUsername(username)) {
            Notification.error('El nombre de usuario debe tener al menos 3 caracteres');
            return;
        }
        
        if (!Validation.isValidPassword(password)) {
            Notification.error('La contraseña debe tener al menos 6 caracteres');
            return;
        }
        
        try {
            // Simulación de login (reemplazar con API real)
            const user = await this.simulateLogin(username, password);
            
            if (user) {
                this.currentUser = user;
                this.isAuthenticated = true;
                
                // Guardar datos
                Storage.setUser(user);
                Storage.setToken('simulated_token_' + Date.now());
                
                if (rememberMe) {
                    Storage.setRefreshToken('simulated_refresh_token_' + Date.now());
                }
                
                Notification.success('¡Bienvenido, ' + user.fullName + '!');
                
                // Redirigir al dashboard correspondiente
                setTimeout(() => {
                    Navigation.redirectToDashboard(user.role);
                }, 1000);
            } else {
                Notification.error('Credenciales incorrectas');
            }
        } catch (error) {
            console.error('Login error:', error);
            Notification.error('Error al iniciar sesión');
        }
    }
    
    async simulateLogin(username, password) {
        // Simulación de usuarios para testing
        const users = {
            'admin': {
                username: 'admin',
                password: 'admin123',
                fullName: 'Administrador del Sistema',
                role: 'admin',
                email: 'admin@softwolf.edu'
            },
            'student': {
                username: 'student',
                password: 'student123',
                fullName: 'María González',
                role: 'student',
                email: 'maria.gonzalez@softwolf.edu',
                grade: '10° A',
                studentId: '2024001'
            },
            'teacher': {
                username: 'teacher',
                password: 'teacher123',
                fullName: 'Profesor Carlos Rodríguez',
                role: 'teacher',
                email: 'carlos.rodriguez@softwolf.edu',
                subject: 'Matemáticas'
            },
            'guardian': {
                username: 'guardian',
                password: 'guardian123',
                fullName: 'Ana Martínez',
                role: 'guardian',
                email: 'ana.martinez@email.com',
                students: ['María González']
            },
            'visitor': {
                username: 'visitor',
                password: 'visitor123',
                fullName: 'Juan Pérez',
                role: 'visitor',
                email: 'juan.perez@email.com',
                purpose: 'Reunión con administración'
            }
        };
        
        const user = users[username];
        if (user && user.password === password) {
            return user;
        }
        
        return null;
    }
    
    togglePasswordVisibility() {
        const passwordInput = document.getElementById('password');
        const toggleBtn = document.querySelector('.toggle-password i');
        
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            toggleBtn.className = 'fas fa-eye-slash';
        } else {
            passwordInput.type = 'password';
            toggleBtn.className = 'fas fa-eye';
        }
    }
    
    showForgotPasswordModal() {
        const modal = document.getElementById('forgotPasswordModal');
        if (modal) {
            modal.style.display = 'flex';
        }
    }
    
    hideForgotPasswordModal() {
        const modal = document.getElementById('forgotPasswordModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }
    
    async handleForgotPassword(event) {
        event.preventDefault();
        
        const email = document.getElementById('recoveryEmail').value;
        
        if (!Validation.isValidEmail(email)) {
            Notification.error('Por favor ingrese un email válido');
            return;
        }
        
        try {
            // Simulación de recuperación de contraseña
            await this.simulatePasswordRecovery(email);
            Notification.success('Se ha enviado un enlace de recuperación a su email');
            this.hideForgotPasswordModal();
        } catch (error) {
            console.error('Password recovery error:', error);
            Notification.error('Error al procesar la solicitud');
        }
    }
    
    async simulatePasswordRecovery(email) {
        // Simulación de delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        return true;
    }
    
    handleLogout() {
        Storage.clearTokens();
        Storage.clearUser();
        this.isAuthenticated = false;
        this.currentUser = null;
        
        Notification.success('Sesión cerrada correctamente');
        setTimeout(() => {
            Navigation.redirectToLogin();
        }, 1000);
    }
    
    loadUserData() {
        if (this.currentUser) {
            this.updateUserInfo();
            this.loadDashboardData();
        }
    }
    
    updateUserInfo() {
        const userNameElement = document.getElementById('userName');
        const userRoleElement = document.getElementById('userRole');
        
        if (userNameElement) {
            userNameElement.textContent = this.currentUser.fullName;
        }
        
        if (userRoleElement) {
            userRoleElement.textContent = this.currentUser.role.charAt(0).toUpperCase() + this.currentUser.role.slice(1);
        }
    }
    
    async loadDashboardData() {
        // Cargar datos específicos del dashboard según el rol
        switch (this.currentUser.role) {
            case 'student':
                this.loadStudentDashboard();
                break;
            case 'admin':
                this.loadAdminDashboard();
                break;
            case 'teacher':
                this.loadTeacherDashboard();
                break;
            case 'guardian':
                this.loadGuardianDashboard();
                break;
            case 'visitor':
                this.loadVisitorDashboard();
                break;
        }
    }
    
    async loadStudentDashboard() {
        // Simular datos del estudiante
        const currentTime = DateTime.getCurrentTime();
        const arrivalStatus = this.getArrivalStatus(currentTime);
        
        // Actualizar información de llegada
        const arrivalTimeElement = document.getElementById('arrivalTime');
        if (arrivalTimeElement) {
            arrivalTimeElement.textContent = DateTime.formatTime(currentTime);
        }
        
        const statusElement = document.getElementById('arrivalStatus');
        if (statusElement) {
            statusElement.textContent = arrivalStatus;
            statusElement.className = `status-badge status-${arrivalStatus.toLowerCase().replace(' ', '-')}`;
        }
    }
    
    async loadAdminDashboard() {
        // Simular estadísticas del sistema
        const stats = {
            totalStudents: 1250,
            presentToday: 1180,
            absentToday: 45,
            lateToday: 25
        };
        
        // Actualizar estadísticas
        Object.keys(stats).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.textContent = stats[key];
            }
        });
    }
    
    async loadTeacherDashboard() {
        // Simular datos del docente
        const classes = [
            { name: 'Matemáticas 10°A', students: 32, present: 28 },
            { name: 'Matemáticas 9°B', students: 30, present: 27 },
            { name: 'Matemáticas 11°C', students: 28, present: 25 }
        ];
        
        // Actualizar información de clases
        this.updateTeacherClasses(classes);
    }
    
    async loadGuardianDashboard() {
        // Simular datos del acudiente
        const students = this.currentUser.students || [];
        
        // Actualizar información de estudiantes
        this.updateGuardianStudents(students);
    }
    
    async loadVisitorDashboard() {
        // Simular datos del visitante
        const visitorInfo = {
            purpose: this.currentUser.purpose || 'Visita general',
            checkInTime: DateTime.formatTime(DateTime.getCurrentTime()),
            expectedDuration: '2 horas'
        };
        
        // Actualizar información del visitante
        this.updateVisitorInfo(visitorInfo);
    }
    
    getArrivalStatus(arrivalTime) {
        if (DateTime.isLate(arrivalTime)) {
            return 'Late';
        } else if (DateTime.isEarly(arrivalTime)) {
            return 'Early';
        } else if (DateTime.isOnTime(arrivalTime)) {
            return 'On Time';
        } else {
            return 'Early';
        }
    }
    
    updateTeacherClasses(classes) {
        const classesContainer = document.getElementById('teacherClasses');
        if (classesContainer) {
            classesContainer.innerHTML = classes.map(cls => `
                <div class="class-card">
                    <h3>${cls.name}</h3>
                    <p>Estudiantes: ${cls.present}/${cls.students}</p>
                    <div class="attendance-bar">
                        <div class="attendance-fill" style="width: ${(cls.present/cls.students)*100}%"></div>
                    </div>
                </div>
            `).join('');
        }
    }
    
    updateGuardianStudents(students) {
        const studentsContainer = document.getElementById('guardianStudents');
        if (studentsContainer) {
            studentsContainer.innerHTML = students.map(student => `
                <div class="student-card">
                    <h3>${student}</h3>
                    <p>Estado: Presente</p>
                    <p>Última actualización: ${DateTime.formatTime(DateTime.getCurrentTime())}</p>
                </div>
            `).join('');
        }
    }
    
    updateVisitorInfo(info) {
        const purposeElement = document.getElementById('visitorPurpose');
        if (purposeElement) {
            purposeElement.textContent = info.purpose;
        }
        
        const checkInElement = document.getElementById('visitorCheckIn');
        if (checkInElement) {
            checkInElement.textContent = info.checkInTime;
        }
        
        const durationElement = document.getElementById('visitorDuration');
        if (durationElement) {
            durationElement.textContent = info.expectedDuration;
        }
    }
    
    showAddStudentModal() {
        Notification.info('Funcionalidad de agregar estudiante en desarrollo');
    }
    
    showAddGuardianModal() {
        Notification.info('Funcionalidad de agregar acudiente en desarrollo');
    }
    
    showAddTeacherModal() {
        Notification.info('Funcionalidad de agregar docente en desarrollo');
    }
    
    showAddVisitorModal() {
        Notification.info('Funcionalidad de registrar visitante en desarrollo');
    }
    
    showProfileModal() {
        Notification.info('Funcionalidad de perfil en desarrollo');
    }
    
    startQRScanner() {
        Notification.info('Escáner QR en desarrollo');
    }
    
    startFingerprintScanner() {
        Notification.info('Escáner de huella dactilar en desarrollo');
    }
    
    updateUI() {
        // Actualizar elementos de la UI según el estado de autenticación
        const loginScreen = document.getElementById('loginScreen');
        if (loginScreen && this.isAuthenticated) {
            loginScreen.style.display = 'none';
        }
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.softwolfApp = new SoftwolfApp();
}); 