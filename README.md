# Vantum Workspace - Task Manager

Este proyecto es la solución al **Caso 1: Gestor de Tareas Standard** para la prueba técnica de Vantum. Es una aplicación Full-Stack que permite a un equipo de diseño gestionar sus tareas, asignarlas, visualizar fechas de vencimiento y monitorear el progreso general mediante un Dashboard.

## Cómo ejecutar el proyecto

### 1. Levantar el Backend (Python / FastAPI)
1. Abre una terminal y navega a la carpeta `backend/`
2. Crea un entorno virtual: `python3 -m venv venv`
3. Activa el entorno virtual:
   - Linux/Mac: `source venv/bin/activate`
   - Windows: `venv\Scripts\activate`
4. Instala las dependencias: `pip install -r requirements.txt`
5. Ejecuta el servidor: `uvicorn main:app --reload`
*La base de datos SQLite se creará automáticamente en la raíz del backend al arrancar.*

### 2. Levantar el Frontend (React / Vite)
1. Abre otra terminal y navega a la carpeta `frontend/`
2. Instala las dependencias: `npm install`
3. Ejecuta el servidor de desarrollo: `npm run dev`
4. Abre la URL que indica la terminal (usualmente `http://localhost:5173`)

---

## Respuestas a la Evaluación

**1. ¿Qué framework/librería elegiste (backend, DB, frontend) y por qué?**
* **Backend:** Elegí **FastAPI** por su excelente integración con Pydantic y tipado estático, lo que permite cumplir con la cultura "Zero Trust" validando datos desde la entrada.
* **Base de Datos:** Elegí **SQLite** integrado con **SQLAlchemy (ORM)**. Como pedían priorizar Docker si se usaba Postgres, opté por SQLite para que el evaluador no necesite instalar contenedores y pueda correr el proyecto en segundos, manteniendo una arquitectura robusta con ORM.
* **Frontend:** Elegí **React con Vite** por su velocidad de compilación, combinado con **Material-UI (MUI)** para garantizar una UX fluida, profesional y accesible sin invertir demasiado tiempo en CSS puro.

**2. ¿Qué arquitectura usaste en el backend y por qué?**
Utilicé una **arquitectura monolítica modular en capas**. Separé las responsabilidades en archivos específicos: `models.py` (Capa de Datos/ORM), `schemas.py` (Capa de Validación/Zero Trust), `database.py` (Conexión), `auth.py` (Capa de Seguridad) y `main.py` (Controladores/Rutas). Esto facilita la escalabilidad; si el proyecto crece, estos archivos se pueden convertir fácilmente en un patrón de carpetas por dominios (Domain-Driven Design).

**3. ¿Qué fue lo más complicado de implementar?**
El manejo del "Zero Trust" coordinando los tres niveles de validación: asegurar que el Frontend enviara los datos correctos, que Pydantic (`schemas.py`) no colapsara al transformar las respuestas complejas del ORM, y mantener la integridad en SQLite.

**4. ¿Qué mejorarías con más tiempo?**
* Implementaría un sistema de *Refresh Tokens* para el JWT.
* Agregaría Docker y Docker Compose para levantar frontend, backend y una base de datos PostgreSQL con un solo comando.
* Añadiría filtros avanzados en la tabla del frontend (filtrar por estado o por persona asignada).

** Funcionalidad Extra Añadida**
Se añadió un botón de **"Exportar para Looker"** que genera y descarga un archivo `.csv` directamente desde un endpoint protegido del backend. Decidí agregar esto porque, aunque el caso pedía un iframe de Looker Studio, en la vida real Looker necesita una fuente de datos estructurada para alimentar sus gráficas.