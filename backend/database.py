from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Usamos SQLite local para facilitar la revisión de la prueba
SQLALCHEMY_DATABASE_URL = "sqlite:///./vantum.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Dependencia para inyectar la sesión de BD en las rutas
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()