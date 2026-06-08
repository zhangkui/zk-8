from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime


class CategoryBase(BaseModel):
    code: str = Field(..., max_length=50)
    name: str = Field(..., max_length=200)
    description: Optional[str] = None
    level: int = 1
    parent_id: Optional[int] = None


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    level: Optional[int] = None
    parent_id: Optional[int] = None


class Category(CategoryBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class SourceBase(BaseModel):
    code: str = Field(..., max_length=50)
    name: str = Field(..., max_length=200)
    description: Optional[str] = None
    category_id: int
    unit: str = Field(..., max_length=50)
    is_active: bool = True


class SourceCreate(SourceBase):
    pass


class SourceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[int] = None
    unit: Optional[str] = None
    is_active: Optional[bool] = None


class Source(SourceBase):
    id: int
    category: Optional[Category] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class FactorBase(BaseModel):
    code: str = Field(..., max_length=50)
    name: str = Field(..., max_length=200)
    source_type: str = Field(..., max_length=100)
    factor_value: float
    unit: str = Field(..., max_length=50)
    gas_type: str = "CO2"
    standard: Optional[str] = None
    year: Optional[int] = None
    description: Optional[str] = None
    is_active: bool = True


class FactorCreate(FactorBase):
    pass


class FactorUpdate(BaseModel):
    name: Optional[str] = None
    source_type: Optional[str] = None
    factor_value: Optional[float] = None
    unit: Optional[str] = None
    gas_type: Optional[str] = None
    standard: Optional[str] = None
    year: Optional[int] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None


class Factor(FactorBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class EmissionDataBase(BaseModel):
    source_id: int
    factor_id: int
    activity_data: float
    activity_date: date
    period_year: int
    period_month: int
    department: Optional[str] = None
    remark: Optional[str] = None


class EmissionDataCreate(EmissionDataBase):
    emission_amount: Optional[float] = None


class EmissionDataUpdate(BaseModel):
    source_id: Optional[int] = None
    factor_id: Optional[int] = None
    activity_data: Optional[float] = None
    emission_amount: Optional[float] = None
    activity_date: Optional[date] = None
    period_year: Optional[int] = None
    period_month: Optional[int] = None
    department: Optional[str] = None
    remark: Optional[str] = None


class EmissionData(EmissionDataBase):
    id: int
    emission_amount: float
    source: Optional[Source] = None
    factor: Optional[Factor] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class TargetBase(BaseModel):
    name: str = Field(..., max_length=200)
    target_year: int
    baseline_year: int
    baseline_emission: float
    target_emission: float
    reduction_percentage: float
    current_emission: float = 0
    description: Optional[str] = None
    status: str = "ongoing"


class TargetCreate(TargetBase):
    pass


class TargetUpdate(BaseModel):
    name: Optional[str] = None
    target_year: Optional[int] = None
    baseline_year: Optional[int] = None
    baseline_emission: Optional[float] = None
    target_emission: Optional[float] = None
    reduction_percentage: Optional[float] = None
    current_emission: Optional[float] = None
    description: Optional[str] = None
    status: Optional[str] = None


class Target(TargetBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class EmissionSummary(BaseModel):
    total_emission: float
    by_category: List[dict]
    by_month: List[dict]
    by_source: List[dict]
    by_department: List[dict]
