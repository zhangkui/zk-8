from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .database import engine, Base
from .routers import categories, sources, factors, emissions, targets

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="企业碳排放核算与报告系统",
    description="企业碳排放核算、因子管理、数据汇总、报表可视化和减排目标跟踪平台",
    version="1.0.0"
)

origins = settings.CORS_ORIGINS.split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(categories.router)
app.include_router(sources.router)
app.include_router(factors.router)
app.include_router(emissions.router)
app.include_router(targets.router)


@app.get("/")
def root():
    return {
        "message": "企业碳排放核算与报告系统 API",
        "docs": "/docs",
        "version": "1.0.0"
    }


@app.get("/api/health")
def health_check():
    return {"status": "healthy"}
