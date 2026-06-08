from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from datetime import date
from ..database import get_db
from .. import models, schemas

router = APIRouter(prefix="/api/emissions", tags=["碳排放数据"])


@router.get("/", response_model=List[schemas.EmissionData])
def list_emissions(
    year: Optional[int] = None,
    month: Optional[int] = None,
    source_id: Optional[int] = None,
    department: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.EmissionData)
    if year:
        query = query.filter(models.EmissionData.period_year == year)
    if month:
        query = query.filter(models.EmissionData.period_month == month)
    if source_id:
        query = query.filter(models.EmissionData.source_id == source_id)
    if department:
        query = query.filter(models.EmissionData.department == department)
    return query.order_by(models.EmissionData.activity_date.desc()).all()


@router.get("/summary", response_model=schemas.EmissionSummary)
def get_emission_summary(year: Optional[int] = Query(None), db: Session = Depends(get_db)):
    query = db.query(models.EmissionData)
    if year:
        query = query.filter(models.EmissionData.period_year == year)

    total = query.with_entities(func.sum(models.EmissionData.emission_amount)).scalar() or 0.0

    by_category = db.query(
        models.EmissionSourceCategory.name.label("name"),
        func.sum(models.EmissionData.emission_amount).label("value")
    ).join(
        models.EmissionSource, models.EmissionSource.id == models.EmissionData.source_id
    ).join(
        models.EmissionSourceCategory, models.EmissionSourceCategory.id == models.EmissionSource.category_id
    ).group_by(
        models.EmissionSourceCategory.name
    ).all()

    by_month = db.query(
        models.EmissionData.period_month.label("month"),
        func.sum(models.EmissionData.emission_amount).label("value")
    ).group_by(
        models.EmissionData.period_month
    ).order_by(
        models.EmissionData.period_month
    ).all()

    by_source = db.query(
        models.EmissionSource.name.label("name"),
        func.sum(models.EmissionData.emission_amount).label("value")
    ).join(
        models.EmissionSource, models.EmissionSource.id == models.EmissionData.source_id
    ).group_by(
        models.EmissionSource.name
    ).order_by(
        func.sum(models.EmissionData.emission_amount).desc()
    ).limit(10).all()

    by_department = db.query(
        models.EmissionData.department.label("name"),
        func.sum(models.EmissionData.emission_amount).label("value")
    ).filter(
        models.EmissionData.department.isnot(None)
    ).group_by(
        models.EmissionData.department
    ).all()

    return schemas.EmissionSummary(
        total_emission=round(total, 4),
        by_category=[{"name": r.name, "value": round(r.value or 0, 4)} for r in by_category],
        by_month=[{"month": r.month, "value": round(r.value or 0, 4)} for r in by_month],
        by_source=[{"name": r.name, "value": round(r.value or 0, 4)} for r in by_source],
        by_department=[{"name": r.name or "未分类", "value": round(r.value or 0, 4)} for r in by_department]
    )


@router.get("/{data_id}", response_model=schemas.EmissionData)
def get_emission(data_id: int, db: Session = Depends(get_db)):
    data = db.query(models.EmissionData).filter(
        models.EmissionData.id == data_id
    ).first()
    if not data:
        raise HTTPException(status_code=404, detail="Emission data not found")
    return data


@router.post("/calculate")
def calculate_emission(source_id: int, factor_id: int, activity_data: float, db: Session = Depends(get_db)):
    source = db.query(models.EmissionSource).filter(models.EmissionSource.id == source_id).first()
    factor = db.query(models.EmissionFactor).filter(models.EmissionFactor.id == factor_id).first()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    if not factor:
        raise HTTPException(status_code=404, detail="Factor not found")
    emission_amount = round(activity_data * factor.factor_value, 4)
    return {
        "source_name": source.name,
        "factor_name": factor.name,
        "activity_data": activity_data,
        "factor_value": factor.factor_value,
        "emission_amount": emission_amount,
        "unit": "tCO2e"
    }


@router.post("/", response_model=schemas.EmissionData)
def create_emission(data: schemas.EmissionDataCreate, db: Session = Depends(get_db)):
    source = db.query(models.EmissionSource).filter(models.EmissionSource.id == data.source_id).first()
    factor = db.query(models.EmissionFactor).filter(models.EmissionFactor.id == data.factor_id).first()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    if not factor:
        raise HTTPException(status_code=404, detail="Factor not found")

    emission_amount = data.emission_amount or round(data.activity_data * factor.factor_value, 4)
    emission = models.EmissionData(
        **data.model_dump(exclude={"emission_amount"}),
        emission_amount=emission_amount
    )
    db.add(emission)
    db.commit()
    db.refresh(emission)
    return emission


@router.put("/{data_id}", response_model=schemas.EmissionData)
def update_emission(data_id: int, data: schemas.EmissionDataUpdate, db: Session = Depends(get_db)):
    emission = db.query(models.EmissionData).filter(
        models.EmissionData.id == data_id
    ).first()
    if not emission:
        raise HTTPException(status_code=404, detail="Emission data not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(emission, key, value)
    db.commit()
    db.refresh(emission)
    return emission


@router.delete("/{data_id}")
def delete_emission(data_id: int, db: Session = Depends(get_db)):
    emission = db.query(models.EmissionData).filter(
        models.EmissionData.id == data_id
    ).first()
    if not emission:
        raise HTTPException(status_code=404, detail="Emission data not found")
    db.delete(emission)
    db.commit()
    return {"message": "Emission data deleted successfully"}
