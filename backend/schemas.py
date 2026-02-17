from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

# --- Esquemas de Usuario ---
class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=4, description="La contraseña no debe estar vacía")

class UserResponse(BaseModel):
    id: int
    email: EmailStr

    class Config:
        from_attributes = True

# --- Esquemas de Tareas ---
class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: str = "To Do"
    assignee: Optional[str] = None
    due_date: Optional[str] = None

class TaskCreate(TaskBase):
    pass

class Task(TaskBase):
    id: int
    class Config:
        from_attributes = True
        orm_mode = True

class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=100)
    description: Optional[str] = None
    status: Optional[str] = Field(None, pattern="^(To Do|In Progress|Done)$")
    assignee: Optional[str] = None
    due_date: Optional[str] = None

class TaskResponse(TaskBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True
        orm_mode = True