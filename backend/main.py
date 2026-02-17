from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import io
import csv
from fastapi.responses import StreamingResponse

# Importaciones locales
import models, schemas, auth
from database import engine, get_db

# 1. Crear las tablas en SQLite automáticamente al arrancar
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Vantum Task Manager API")

# 2. Configuración CORS (Permite al Frontend en Vite hacer peticiones al Backend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- RUTAS DE AUTENTICACIÓN ---

@app.post("/api/auth/login")
def login(user_data: schemas.UserLogin):
    # Regla del negocio: "No validar credenciales, cualquier email válido devuelve token"
    # Zero Trust: Pydantic ya validó que el formato del email y el password sean correctos.
    
    # Generamos el token usando el email como identificador (subject)
    access_token = auth.create_access_token(data={"sub": user_data.email})
    
    # Retorna token + datos del usuario (Requisito de la prueba)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "email": user_data.email
        }
    }

# --- RUTAS PROTEGIDAS (CRUD TAREAS) ---

@app.get("/api/tasks", response_model=list[schemas.Task])
def get_tasks(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: str = Depends(auth.get_current_user)):
    tasks = db.query(models.Task).offset(skip).limit(limit).all()
    return tasks

@app.post("/api/tasks", response_model=schemas.TaskResponse)
def create_task(task: schemas.TaskCreate, db: Session = Depends(get_db), current_user: str = Depends(auth.get_current_user)):
    db_task = models.Task(**task.model_dump())
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

@app.put("/api/tasks/{task_id}", response_model=schemas.TaskResponse)
def update_task(task_id: int, task_update: schemas.TaskUpdate, db: Session = Depends(get_db), current_user: str = Depends(auth.get_current_user)):
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")
    
    update_data = task_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_task, key, value)
        
    db.commit()
    db.refresh(db_task)
    return db_task

@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db), current_user: str = Depends(auth.get_current_user)):
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")
    
    db.delete(db_task)
    db.commit()
    return {"message": "Tarea eliminada exitosamente"}

@app.get("/api/tasks/export")
def export_tasks_csv(db: Session = Depends(get_db), current_user: str = Depends(auth.get_current_user)):
    tasks = db.query(models.Task).all()
    
    # Usamos un buffer de memoria para escribir el CSV sin crear archivos físicos
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Escribimos las cabeceras del CSV
    writer.writerow(["ID", "Titulo", "Descripcion", "Estado"])
    
    # Escribimos los datos de las tareas
    for task in tasks:
        writer.writerow([task.id, task.title, task.description, task.status])
    
    output.seek(0)
    
    # Devolvemos el archivo como un Stream para que el navegador inicie la descarga
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=tareas_looker_studio.csv"}
    )