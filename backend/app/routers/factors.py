from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from .. import models, schemas

router = APIRouter(prefix="/api/factors", tags=["排放因子"])


@router.get("/", response_model=List[schemas.Factor])
def list_factors(source_type: Optional[str] = None, gas_type: Optional[str] = None, is_active: Optional[bool] = None, db: Session = Depends(get_db)):
    query = db.query(models.EmissionFactor)
    if source_type:
        query = query.filter(models.EmissionFactor.source_type == source_type)
    if gas_type:
        query = query.filter(models.EmissionFactor.gas_type == gas_type)
    if is_active is not None:
        query = query.filter(models.EmissionFactor.is_active == is_active)
    return query.all()


@router.get("/{factor_id}", response_model=schemas.Factor)
def get_factor(factor_id: int, db: Session = Depends(get_db)):
    factor = db.query(models.EmissionFactor).filter(
        models.EmissionFactor.id == factor_id
    ).first()
    if not factor:
        raise HTTPException(status_code=404, detail="Factor not found")
    return factor


@router.post("/", response_model=schemas.Factor)
def create_factor(data: schemas.FactorCreate, db: Session = Depends(get_db)):
    existing = db.query(models.EmissionFactor).filter(
        models.EmissionFactor.code == data.code
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Factor code already exists")
    factor = models.EmissionFactor(**data.model_dump())
    db.add(factor)
    db.commit()
    db.refresh(factor)
    return factor


@router.put("/{factor_id}", response_model=schemas.Factor)
def update_factor(factor_id: int, data: schemas.FactorUpdate, db: Session = Depends(get_db)):
    factor = db.query(models.EmissionFactor).filter(
        models.EmissionFactor.id == factor_id
    ).first()
    if not factor:
        raise HTTPException(status_code=404, detail="Factor not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(factor, key, value)
    db.commit()
    db.refresh(factor)
    return factor


@router.delete("/{factor_id}")
def delete_factor(factor_id: int, db: Session = Depends(get_db)):
    factor = db.query(models.EmissionFactor).filter(
        models.EmissionFactor.id == factor_id
    ).first()
    if not factor:
        raise HTTPException(status_code=404, detail="Factor not found")
    db.delete(factor)
    db.commit()
    return {"message": "Factor deleted successfully"}
