# 🐺 Softwolf Frontend Standalone

Frontend completamente funcional del sistema Softwolf - Control de Asistencia Escolar.

## 🚀 Inicio Rápido

### 1. Iniciar el servidor
```bash
cd frontend-standalone
npm start
```

### 2. Abrir en el navegador
- **URL**: http://localhost:3000
- **Página principal**: http://localhost:3000/index.html

## 📁 Estructura del Proyecto

```
frontend-standalone/
├── index.html              # Página principal de login
├── welcome.html            # Página de bienvenida
├── forgot-password.html    # Recuperar contraseña
├── dashboard/              # Dashboards por rol
│   ├── admin.html         # Dashboard de administrador
│   ├── teacher.html       # Dashboard de docente
│   ├── student.html       # Dashboard de estudiante
│   ├── guardian.html      # Dashboard de acudiente
│   └── visitor.html       # Dashboard de visitante
├── css/                    # Estilos CSS
├── js/                     # JavaScript
├── assets/                 # Imágenes y recursos
├── server.js               # Servidor HTTP simple
└── package.json            # Configuración del proyecto
```

## 🎯 Características

- ✅ **Sin restricciones de seguridad** (solo para desarrollo)
- ✅ **CORS habilitado** para todas las rutas
- ✅ **Servidor HTTP simple** y rápido
- ✅ **Manejo automático de MIME types**
- ✅ **Páginas 404 personalizadas**
- ✅ **Logs de todas las peticiones**

## 🔧 Comandos Disponibles

```bash
npm start          # Iniciar servidor
npm run dev        # Iniciar en modo desarrollo
npm run serve      # Usar npx serve (alternativa)
```

## 🌐 URLs Disponibles

- **/** → Página principal (login)
- **/welcome.html** → Página de bienvenida
- **/forgot-password.html** → Recuperar contraseña
- **/dashboard/admin.html** → Dashboard de administrador
- **/dashboard/teacher.html** → Dashboard de docente
- **/dashboard/student.html** → Dashboard de estudiante
- **/dashboard/guardian.html** → Dashboard de acudiente
- **/dashboard/visitor.html** → Dashboard de visitante

## ⚠️ Notas Importantes

- Este servidor está **configurado sin restricciones de seguridad**
- **Solo para uso en desarrollo local**
- **No usar en producción**
- CORS está habilitado para todas las rutas
- No hay autenticación ni autorización

## 🚫 Limitaciones

- No hay base de datos
- No hay autenticación real
- No hay validación de usuarios
- Solo simula la funcionalidad del frontend

## 📱 Compatibilidad

- ✅ Chrome, Firefox, Safari, Edge
- ✅ Móviles y tablets
- ✅ Diseño responsivo completo

---

**Desarrollado con ❤️ para mejorar la educación**
