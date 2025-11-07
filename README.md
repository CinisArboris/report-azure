# Azure DevOps Builds Report

Aplicación Angular para visualizar reportes gráficos de builds de pipelines de Azure DevOps.

## 🎯 Características

- ✅ Listado de proyectos de Azure DevOps
- ✅ Selección de repositorios por proyecto
- ✅ Reportes gráficos de builds (últimos 7 días por defecto)
- ✅ Métricas clave: éxito, fallo, cancelados
- ✅ Timeline visual de ejecuciones
- ✅ Gráficos interactivos (Pie, Bar, Line charts)
- ✅ Arquitectura SOLID
- ✅ Código 100% tipado con TypeScript
- ✅ Cache inteligente (15 minutos)
- ✅ Manejo de errores y estados de carga

## 📋 Requisitos Previos

- Node.js (v18 o superior)
- npm o yarn
- Cuenta de Azure DevOps
- Personal Access Token (PAT) de Azure DevOps

## 🚀 Instalación

1. Clonar el repositorio:
```bash
git clone <repository-url>
cd report-azure
```

2. Instalar dependencias:
```bash
npm install
```

3. Configurar credenciales de Azure DevOps:
   
   Edita el archivo `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  azureOrganization: 'tu-organizacion',  // Nombre de tu organización de Azure DevOps
  azureToken: 'tu-pat-token',            // Personal Access Token
  defaultReportDays: 7,
  cacheTimeoutMinutes: 15,
  apiBaseUrl: 'https://dev.azure.com'
};
```

   Para producción, edita `src/environments/environment.prod.ts` con las mismas variables.

4. Iniciar el servidor de desarrollo:
```bash
npm start
```

5. Abrir el navegador en `http://localhost:4200`

## 🔐 Obtener Personal Access Token (PAT)

1. Ve a Azure DevOps → User Settings → Personal Access Tokens
2. Crea un nuevo token con los siguientes permisos:
   - **Code (Read)**: Leer código
   - **Build (Read)**: Leer builds
   - **Project and team (Read)**: Leer proyectos y equipos

3. Copia el token y úsalo en `environment.ts`

## 📁 Estructura del Proyecto

```
src/app/
├── core/
│   ├── interfaces/        # Interfaces TypeScript
│   ├── models/           # Modelos de dominio
│   ├── constants/        # Constantes y configuraciones
│   └── config/           # Servicio de configuración
├── services/
│   ├── azure/           # Servicios de Azure DevOps API
│   ├── storage/         # Servicio de cache
│   └── report/          # Servicios de reportes y gráficos
├── components/
│   ├── project-selector/    # Selector de proyectos
│   ├── repository-list/     # Lista de repositorios
│   ├── build-reports/       # Componentes de reportes
│   └── shared/              # Componentes compartidos
├── utils/
│   ├── formatters/      # Utilidades de formateo
│   └── validators/      # Validadores
└── guards/              # Guards de rutas
```

## 🏗️ Arquitectura SOLID

El proyecto sigue los principios SOLID:

- **SRP**: Cada servicio/componente tiene una única responsabilidad
- **OCP**: Extensible sin modificar código existente
- **LSP**: Interfaces consistentes
- **ISP**: Interfaces específicas y segregadas
- **DIP**: Dependencias de abstracciones, no implementaciones

## 📊 Tipos de Gráficos

1. **Pie Chart**: Distribución de resultados (exitosos, fallidos, cancelados)
2. **Bar Chart**: Builds por día de la semana
3. **Line Chart**: Tendencia de éxito en el tiempo
4. **Timeline**: Ejecuciones secuenciales con estados
5. **Metric Cards**: KPIs principales (total, éxito, fallo, cancelados, tasa de éxito)

## 🔧 Configuración

### Variables de Entorno

El archivo `src/environments/environment.ts` contiene:

- `azureOrganization`: Nombre de tu organización de Azure DevOps
- `azureToken`: Personal Access Token
- `defaultReportDays`: Días por defecto para el reporte (7)
- `cacheTimeoutMinutes`: Tiempo de cache en minutos (15)

### Personalizar Cache

El tiempo de cache se puede modificar en `environment.ts`. Los datos se cachean por:
- Lista de proyectos
- Repositorios por proyecto
- Builds por repositorio y rango de fechas

## 🧪 Desarrollo

### Generar un nuevo componente:
```bash
ng generate component nombre-componente
```

### Ejecutar tests:
```bash
npm test
```

### Build para producción:
```bash
npm run build
```

## 📝 Uso

1. **Seleccionar Proyecto**: La aplicación muestra todos los proyectos disponibles
2. **Seleccionar Repositorio**: Elige un repositorio del proyecto seleccionado
3. **Configurar Días**: Ajusta el número de días para el reporte (por defecto 7)
4. **Ver Reportes**: Los gráficos se generan automáticamente

## 🛠️ Tecnologías Utilizadas

- **Angular 20**: Framework principal
- **TypeScript**: Lenguaje de programación
- **Chart.js**: Librería de gráficos
- **ng2-charts**: Integración de Chart.js con Angular
- **RxJS**: Programación reactiva
- **Azure DevOps REST API**: API de Azure DevOps

## 📚 APIs Utilizadas

- `GET /_apis/projects`: Listar proyectos
- `GET /_apis/git/repositories`: Listar repositorios
- `GET /_apis/build/builds`: Obtener builds

## 🔍 Solución de Problemas

### Error: "Organización de Azure no configurada"
- Verifica que `azureOrganization` esté configurado en `environment.ts`

### Error: "No autorizado"
- Verifica que el PAT tenga los permisos correctos
- Verifica que el token no haya expirado

### No se muestran proyectos:
- Verifica la conexión a internet
- Verifica que el nombre de la organización sea correcto
- Verifica los permisos del PAT

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

Para soporte, abre un issue en el repositorio.

---

Desarrollado con ❤️ usando Angular
