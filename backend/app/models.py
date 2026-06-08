from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship, declarative_base
from sqlalchemy.sql import func
from .database import Base


class EmissionSourceCategory(Base):
    __tablename__ = "emission_source_categories"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    level = Column(Integer, default=1)
    parent_id = Column(Integer, ForeignKey("emission_source_categories.id"), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, onupdate=func.now())

    parent = relationship("EmissionSourceCategory", remote_side=[id], backref="children")
    sources = relationship("EmissionSource", back_populates="category")


class EmissionSource(Base):
    __tablename__ = "emission_sources"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    category_id = Column(Integer, ForeignKey("emission_source_categories.id"), nullable=False)
    unit = Column(String(50), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, onupdate=func.now())

    category = relationship("EmissionSourceCategory", back_populates="sources")
    emission_data = relationship("EmissionData", back_populates="source")


class EmissionFactor(Base):
    __tablename__ = "emission_factors"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(200), nullable=False)
    source_type = Column(String(100), nullable=False)
    factor_value = Column(Float, nullable=False)
    unit = Column(String(50), nullable=False)
    gas_type = Column(String(50), default="CO2")
    standard = Column(String(200), nullable=True)
    year = Column(Integer, nullable=True)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, onupdate=func.now())


class EmissionData(Base):
    __tablename__ = "emission_data"

    id = Column(Integer, primary_key=True, index=True)
    source_id = Column(Integer, ForeignKey("emission_sources.id"), nullable=False)
    factor_id = Column(Integer, ForeignKey("emission_factors.id"), nullable=False)
    activity_data = Column(Float, nullable=False)
    emission_amount = Column(Float, nullable=False)
    activity_date = Column(Date, nullable=False)
    period_year = Column(Integer, nullable=False)
    period_month = Column(Integer, nullable=False)
    department = Column(String(100), nullable=True)
    remark = Column(Text, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, onupdate=func.now())

    source = relationship("EmissionSource", back_populates="emission_data")
    factor = relationship("EmissionFactor")


class ReductionTarget(Base):
    __tablename__ = "reduction_targets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    target_year = Column(Integer, nullable=False)
    baseline_year = Column(Integer, nullable=False)
    baseline_emission = Column(Float, nullable=False)
    target_emission = Column(Float, nullable=False)
    reduction_percentage = Column(Float, nullable=False)
    current_emission = Column(Float, default=0)
    description = Column(Text, nullable=True)
    status = Column(String(50), default="ongoing")
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, onupdate=func.now())
