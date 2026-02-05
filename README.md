# Frontend - Vue.js

Interfaz de usuario para el sistema de gestión de vehículos.

## 🚀 Inicio Rápido

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con la URL de tu API

# Iniciar servidor de desarrollo
npm run dev
```

Aplicación disponible en: http://localhost:5173

## ⚙️ Configuración

Crea un archivo `.env` con la URL del backend:

```env
VITE_API_URL=http://localhost:8000
```

## 📦 Build para producción

```bash
npm run build
npm run preview  # Vista previa del build
```

## Estructura

```
frontend/
├── src/
│   ├── components/      # Componentes Vue
│   │   ├── Login.vue
│   │   ├── Register.vue
│   │   └── Dashboard.vue
│   ├── App.vue         # Componente raíz
│   ├── main.js         # Punto de entrada
│   ├── router.js       # Configuración de rutas
│   ├── api.js          # Cliente API
│   └── style.css       # Estilos globales
├── index.html          # HTML principal
├── vite.config.js      # Configuración Vite
└── package.json        # Dependencias
```

## Componentes

- **Login**: Inicio de sesión
- **Register**: Registro de nuevos usuarios
- **Dashboard**: Gestión de vehículos (requiere autenticación)
# frontexamenfinal
