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
    title: str = Field(..., min_length=3, max_length=100, description="El título es obligatorio")
    description: Optional[str] = None
    status: Optional[str] = Field("To Do", pattern="^(To Do|In Progress|Done)$")
    deadline: Optional[datetime] = None
    assignee_id: Optional[int] = None

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=100)
    description: Optional[str] = None
    status: Optional[str] = Field(None, pattern="^(To Do|In Progress|Done)$")
    deadline: Optional[datetime] = None
    assignee_id: Optional[int] = None

class TaskResponse(TaskBase):
    id: int
    created_at: datetime
    assignee: Optional[UserResponse] = None

    class Config:
        from_attributes = True