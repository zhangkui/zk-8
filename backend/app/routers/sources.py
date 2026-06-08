from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from .. import models, schemas

router = APIRouter(prefix="/api/sources", tags=["排放源"])


@router.get("/", response_model=List[schemas.Source])
def list_sources(category_id: Optional[int] = None, is_active: Optional[bool] = None, db: Session = Depends(get_db)):
    query = db.query(models.EmissionSource)
    if category_id:
        query = query.filter(models.EmissionSource.category_id == category_id)
    if is_active is not None:
        query = query.filter(models.EmissionSource.is_active == is_active)
    return query.all()


@router.get("/{source_id}", response_model=schemas.Source)
def get_source(source_id: int, db: Session = Depends(get_db)):
    source = db.query(models.EmissionSource).filter(
        models.EmissionSource.id == source_id
    ).first()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    return source


@router.post("/", response_model=schemas.Source)
def create_source(data: schemas.SourceCreate, db: Session = Depends(get_db)):
    existing = db.query(models.EmissionSource).filter(
        models.EmissionSource.code == data.code
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Source code already exists")
    source = models.EmissionSource(**data.model_dump())
    db.add(source)
    db.commit()
    db.refresh(source)
    return source


@router.put("/{source_id}", response_model=schemas.Source)
def update_source(source_id: int, data: schemas.SourceUpdate, db: Session = Depends(get_db)):
    source = db.query(models.EmissionSource).filter(
        models.EmissionSource.id == source_id
    ).first()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(source, key, value)
    db.commit()
    db.refresh(source)
    return source


@router.delete("/{source_id}")
def delete_source(source_id: int, db: Session = Depends(get_db)):
    source = db.query(models.EmissionSource).filter(
        models.EmissionSource.id == source_id
    ).first()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    db.delete(source)
    db.commit()
    return {"message": "Source deleted successfully"}
