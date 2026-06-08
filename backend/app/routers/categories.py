from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from .. import models, schemas

router = APIRouter(prefix="/api/categories", tags=["排放源分类"])


@router.get("/", response_model=List[schemas.Category])
def list_categories(db: Session = Depends(get_db)):
    return db.query(models.EmissionSourceCategory).all()


@router.get("/tree", response_model=List[dict])
def get_category_tree(db: Session = Depends(get_db)):
    categories = db.query(models.EmissionSourceCategory).all()
    cat_map = {c.id: {**schemas.Category.model_validate(c).model_dump(), "children": []} for c in categories}
    roots = []
    for c in categories:
        if c.parent_id and c.parent_id in cat_map:
            cat_map[c.parent_id]["children"].append(cat_map[c.id])
        else:
            roots.append(cat_map[c.id])
    return roots


@router.get("/{category_id}", response_model=schemas.Category)
def get_category(category_id: int, db: Session = Depends(get_db)):
    category = db.query(models.EmissionSourceCategory).filter(
        models.EmissionSourceCategory.id == category_id
    ).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    return category


@router.post("/", response_model=schemas.Category)
def create_category(data: schemas.CategoryCreate, db: Session = Depends(get_db)):
    existing = db.query(models.EmissionSourceCategory).filter(
        models.EmissionSourceCategory.code == data.code
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Category code already exists")
    category = models.EmissionSourceCategory(**data.model_dump())
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


@router.put("/{category_id}", response_model=schemas.Category)
def update_category(category_id: int, data: schemas.CategoryUpdate, db: Session = Depends(get_db)):
    category = db.query(models.EmissionSourceCategory).filter(
        models.EmissionSourceCategory.id == category_id
    ).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(category, key, value)
    db.commit()
    db.refresh(category)
    return category


@router.delete("/{category_id}")
def delete_category(category_id: int, db: Session = Depends(get_db)):
    category = db.query(models.EmissionSourceCategory).filter(
        models.EmissionSourceCategory.id == category_id
    ).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    db.delete(category)
    db.commit()
    return {"message": "Category deleted successfully"}
