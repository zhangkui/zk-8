from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from ..database import get_db
from .. import models, schemas

router = APIRouter(prefix="/api/targets", tags=["减排目标"])


@router.get("/", response_model=List[schemas.Target])
def list_targets(db: Session = Depends(get_db)):
    targets = db.query(models.ReductionTarget).all()
    for target in targets:
        current = db.query(func.sum(models.EmissionData.emission_amount)).filter(
            models.EmissionData.period_year == target.target_year
        ).scalar() or 0.0
        target.current_emission = round(current, 4)
    db.commit()
    return db.query(models.ReductionTarget).all()


@router.get("/{target_id}", response_model=schemas.Target)
def get_target(target_id: int, db: Session = Depends(get_db)):
    target = db.query(models.ReductionTarget).filter(
        models.ReductionTarget.id == target_id
    ).first()
    if not target:
        raise HTTPException(status_code=404, detail="Target not found")
    current = db.query(func.sum(models.EmissionData.emission_amount)).filter(
        models.EmissionData.period_year == target.target_year
    ).scalar() or 0.0
    target.current_emission = round(current, 4)
    return target


@router.get("/{target_id}/progress")
def get_target_progress(target_id: int, db: Session = Depends(get_db)):
    target = db.query(models.ReductionTarget).filter(
        models.ReductionTarget.id == target_id
    ).first()
    if not target:
        raise HTTPException(status_code=404, detail="Target not found")

    current = db.query(func.sum(models.EmissionData.emission_amount)).filter(
        models.EmissionData.period_year == target.target_year
    ).scalar() or 0.0

    reduction_needed = target.baseline_emission - target.target_emission
    reduced_amount = target.baseline_emission - current
    progress_percent = round((reduced_amount / reduction_needed) * 100, 2) if reduction_needed > 0 else 0

    return {
        "target_id": target.id,
        "target_name": target.name,
        "baseline_year": target.baseline_year,
        "target_year": target.target_year,
        "baseline_emission": target.baseline_emission,
        "target_emission": target.target_emission,
        "current_emission": round(current, 4),
        "reduction_needed": round(reduction_needed, 4),
        "reduced_amount": round(reduced_amount, 4),
        "progress_percent": progress_percent,
        "status": target.status
    }


@router.post("/", response_model=schemas.Target)
def create_target(data: schemas.TargetCreate, db: Session = Depends(get_db)):
    target = models.ReductionTarget(**data.model_dump())
    db.add(target)
    db.commit()
    db.refresh(target)
    return target


@router.put("/{target_id}", response_model=schemas.Target)
def update_target(target_id: int, data: schemas.TargetUpdate, db: Session = Depends(get_db)):
    target = db.query(models.ReductionTarget).filter(
        models.ReductionTarget.id == target_id
    ).first()
    if not target:
        raise HTTPException(status_code=404, detail="Target not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(target, key, value)
    db.commit()
    db.refresh(target)
    return target


@router.delete("/{target_id}")
def delete_target(target_id: int, db: Session = Depends(get_db)):
    target = db.query(models.ReductionTarget).filter(
        models.ReductionTarget.id == target_id
    ).first()
    if not target:
        raise HTTPException(status_code=404, detail="Target not found")
    db.delete(target)
    db.commit()
    return {"message": "Target deleted successfully"}
