from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from enum import Enum


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Enums
class EstadoProyecto(str, Enum):
    EN_CURSO = "En curso"
    FINALIZADO = "Finalizado"
    EN_PAUSA = "En pausa"

class Prioridad(str, Enum):
    ALTA = "Alta"
    MEDIA = "Media"
    BAJA = "Baja"

class EstadoMVP(str, Enum):
    PLANEADO = "Planeado"
    EN_DESARROLLO = "En desarrollo"
    EN_REVISION = "En revisión"
    FINALIZADO = "Finalizado"


# Models
class ProyectoCreate(BaseModel):
    nombre: str
    responsable: str
    estado: EstadoProyecto = EstadoProyecto.EN_CURSO
    prioridad: Prioridad = Prioridad.MEDIA

class Proyecto(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nombre: str
    responsable: str
    estado: EstadoProyecto
    prioridad: Prioridad
    mvp_actual_id: Optional[str] = None
    avance_mvp: float = 0.0
    fecha_creacion: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProyectoUpdate(BaseModel):
    nombre: Optional[str] = None
    responsable: Optional[str] = None
    estado: Optional[EstadoProyecto] = None
    prioridad: Optional[Prioridad] = None
    mvp_actual_id: Optional[str] = None
    avance_mvp: Optional[float] = None


class MVPCreate(BaseModel):
    nombre: str
    proyecto_id: str
    estado: EstadoMVP = EstadoMVP.PLANEADO
    en_produccion: bool = False
    avance_porcentaje: float = 0.0

class MVP(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nombre: str
    proyecto_id: str
    estado: EstadoMVP
    en_produccion: bool
    avance_porcentaje: float
    fecha_creacion: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MVPUpdate(BaseModel):
    nombre: Optional[str] = None
    estado: Optional[EstadoMVP] = None
    en_produccion: Optional[bool] = None
    avance_porcentaje: Optional[float] = None


class DashboardStats(BaseModel):
    total_proyectos: int
    proyectos_activos: int
    total_mvps: int
    mvps_en_progreso: int
    avance_promedio: float


# Proyectos Endpoints
@api_router.post("/proyectos", response_model=Proyecto)
async def crear_proyecto(input: ProyectoCreate):
    proyecto_dict = input.model_dump()
    proyecto_obj = Proyecto(**proyecto_dict)
    
    doc = proyecto_obj.model_dump()
    doc['fecha_creacion'] = doc['fecha_creacion'].isoformat()
    
    await db.proyectos.insert_one(doc)
    return proyecto_obj

@api_router.get("/proyectos", response_model=List[Proyecto])
async def obtener_proyectos():
    proyectos = await db.proyectos.find({}, {"_id": 0}).to_list(1000)
    
    for proyecto in proyectos:
        if isinstance(proyecto['fecha_creacion'], str):
            proyecto['fecha_creacion'] = datetime.fromisoformat(proyecto['fecha_creacion'])
    
    return proyectos

@api_router.get("/proyectos/{proyecto_id}", response_model=Proyecto)
async def obtener_proyecto(proyecto_id: str):
    proyecto = await db.proyectos.find_one({"id": proyecto_id}, {"_id": 0})
    if not proyecto:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    
    if isinstance(proyecto['fecha_creacion'], str):
        proyecto['fecha_creacion'] = datetime.fromisoformat(proyecto['fecha_creacion'])
    
    return proyecto

@api_router.put("/proyectos/{proyecto_id}", response_model=Proyecto)
async def actualizar_proyecto(proyecto_id: str, input: ProyectoUpdate):
    proyecto = await db.proyectos.find_one({"id": proyecto_id}, {"_id": 0})
    if not proyecto:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    
    update_data = {k: v for k, v in input.model_dump().items() if v is not None}
    
    if update_data:
        await db.proyectos.update_one({"id": proyecto_id}, {"$set": update_data})
    
    proyecto_actualizado = await db.proyectos.find_one({"id": proyecto_id}, {"_id": 0})
    if isinstance(proyecto_actualizado['fecha_creacion'], str):
        proyecto_actualizado['fecha_creacion'] = datetime.fromisoformat(proyecto_actualizado['fecha_creacion'])
    
    return proyecto_actualizado

@api_router.delete("/proyectos/{proyecto_id}")
async def eliminar_proyecto(proyecto_id: str):
    result = await db.proyectos.delete_one({"id": proyecto_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    return {"message": "Proyecto eliminado exitosamente"}


# MVPs Endpoints
@api_router.post("/mvps", response_model=MVP)
async def crear_mvp(input: MVPCreate):
    # Verificar que el proyecto existe
    proyecto = await db.proyectos.find_one({"id": input.proyecto_id})
    if not proyecto:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    
    mvp_dict = input.model_dump()
    mvp_obj = MVP(**mvp_dict)
    
    doc = mvp_obj.model_dump()
    doc['fecha_creacion'] = doc['fecha_creacion'].isoformat()
    
    await db.mvps.insert_one(doc)
    
    # Actualizar el proyecto con el MVP actual
    await db.proyectos.update_one(
        {"id": input.proyecto_id},
        {"$set": {"mvp_actual_id": mvp_obj.id, "avance_mvp": mvp_obj.avance_porcentaje}}
    )
    
    return mvp_obj

@api_router.get("/mvps", response_model=List[MVP])
async def obtener_mvps(proyecto_id: Optional[str] = None):
    query = {"proyecto_id": proyecto_id} if proyecto_id else {}
    mvps = await db.mvps.find(query, {"_id": 0}).to_list(1000)
    
    for mvp in mvps:
        if isinstance(mvp['fecha_creacion'], str):
            mvp['fecha_creacion'] = datetime.fromisoformat(mvp['fecha_creacion'])
    
    return mvps

@api_router.get("/mvps/{mvp_id}", response_model=MVP)
async def obtener_mvp(mvp_id: str):
    mvp = await db.mvps.find_one({"id": mvp_id}, {"_id": 0})
    if not mvp:
        raise HTTPException(status_code=404, detail="MVP no encontrado")
    
    if isinstance(mvp['fecha_creacion'], str):
        mvp['fecha_creacion'] = datetime.fromisoformat(mvp['fecha_creacion'])
    
    return mvp

@api_router.put("/mvps/{mvp_id}", response_model=MVP)
async def actualizar_mvp(mvp_id: str, input: MVPUpdate):
    mvp = await db.mvps.find_one({"id": mvp_id}, {"_id": 0})
    if not mvp:
        raise HTTPException(status_code=404, detail="MVP no encontrado")
    
    update_data = {k: v for k, v in input.model_dump().items() if v is not None}
    
    if update_data:
        await db.mvps.update_one({"id": mvp_id}, {"$set": update_data})
        
        # Si se actualiza el avance, también actualizar el proyecto
        if 'avance_porcentaje' in update_data:
            await db.proyectos.update_one(
                {"mvp_actual_id": mvp_id},
                {"$set": {"avance_mvp": update_data['avance_porcentaje']}}
            )
    
    mvp_actualizado = await db.mvps.find_one({"id": mvp_id}, {"_id": 0})
    if isinstance(mvp_actualizado['fecha_creacion'], str):
        mvp_actualizado['fecha_creacion'] = datetime.fromisoformat(mvp_actualizado['fecha_creacion'])
    
    return mvp_actualizado

@api_router.delete("/mvps/{mvp_id}")
async def eliminar_mvp(mvp_id: str):
    result = await db.mvps.delete_one({"id": mvp_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="MVP no encontrado")
    return {"message": "MVP eliminado exitosamente"}


# Dashboard Endpoint
@api_router.get("/dashboard/stats", response_model=DashboardStats)
async def obtener_stats_dashboard():
    total_proyectos = await db.proyectos.count_documents({})
    proyectos_activos = await db.proyectos.count_documents({"estado": "En curso"})
    
    total_mvps = await db.mvps.count_documents({})
    mvps_en_progreso = await db.mvps.count_documents({"estado": {"$in": ["En desarrollo", "En revisión"]}})
    
    # Calcular avance promedio
    mvps = await db.mvps.find({}, {"_id": 0, "avance_porcentaje": 1}).to_list(1000)
    avance_promedio = sum(mvp['avance_porcentaje'] for mvp in mvps) / len(mvps) if mvps else 0.0
    
    return DashboardStats(
        total_proyectos=total_proyectos,
        proyectos_activos=proyectos_activos,
        total_mvps=total_mvps,
        mvps_en_progreso=mvps_en_progreso,
        avance_promedio=round(avance_promedio, 2)
    )


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()