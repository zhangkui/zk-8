import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from datetime import date
from app.database import SessionLocal
from app import models

db = SessionLocal()

try:
    cat_data = [
        {"code": "SCOPE1", "name": "直接排放（范围1）", "description": "企业拥有或控制的排放源直接产生的温室气体排放", "level": 1, "parent_id": None},
        {"code": "SCOPE2", "name": "能源间接排放（范围2）", "description": "企业购买的电力、蒸汽、热水和制冷产生的间接排放", "level": 1, "parent_id": None},
        {"code": "SCOPE3", "name": "其他间接排放（范围3）", "description": "企业价值链中产生的其他间接排放", "level": 1, "parent_id": None},
        {"code": "S1-FUEL", "name": "固定燃料燃烧", "description": "锅炉、熔炉、内燃机等固定燃烧设备", "level": 2, "parent_id": 1},
        {"code": "S1-MOBILE", "name": "移动源燃烧", "description": "公司车辆、机械等移动设备燃料燃烧", "level": 2, "parent_id": 1},
        {"code": "S1-PROCESS", "name": "工业过程排放", "description": "生产工艺过程中产生的排放", "level": 2, "parent_id": 1},
        {"code": "S2-ELECTRICITY", "name": "外购电力", "description": "外购电力产生的间接排放", "level": 2, "parent_id": 2},
        {"code": "S2-HEAT", "name": "外购蒸汽/热水", "description": "外购蒸汽和热水产生的间接排放", "level": 2, "parent_id": 2},
        {"code": "S3-UPSTREAM", "name": "上游价值链排放", "description": "原材料采购、运输等上游活动", "level": 2, "parent_id": 3},
        {"code": "S3-DOWNSTREAM", "name": "下游价值链排放", "description": "产品分销、使用、废弃处理等", "level": 2, "parent_id": 3},
    ]

    for item in cat_data:
        cat = models.EmissionSourceCategory(**item)
        db.add(cat)
    db.commit()

    source_data = [
        {"code": "COAL", "name": "煤炭燃烧", "description": "工业锅炉燃煤", "category_id": 4, "unit": "吨", "is_active": True},
        {"code": "NATURAL_GAS", "name": "天然气燃烧", "description": "燃气锅炉天然气消耗", "category_id": 4, "unit": "万立方米", "is_active": True},
        {"code": "GASOLINE", "name": "汽油消耗", "description": "公司车辆汽油消耗", "category_id": 5, "unit": "吨", "is_active": True},
        {"code": "DIESEL", "name": "柴油消耗", "description": "柴油车辆和设备", "category_id": 5, "unit": "吨", "is_active": True},
        {"code": "ELEC", "name": "外购电力", "description": "生产和办公用电", "category_id": 7, "unit": "万千瓦时", "is_active": True},
        {"code": "HEAT", "name": "外购蒸汽", "description": "外购工业蒸汽", "category_id": 8, "unit": "吉焦", "is_active": True},
        {"code": "RAW_MATERIAL", "name": "原材料运输", "description": "原材料公路运输", "category_id": 9, "unit": "吨公里", "is_active": True},
    ]

    for item in source_data:
        src = models.EmissionSource(**item)
        db.add(src)
    db.commit()

    factor_data = [
        {"code": "EF-COAL", "name": "煤炭排放因子", "source_type": "化石燃料", "factor_value": 2.66, "unit": "tCO2/t", "gas_type": "CO2", "standard": "IPCC 2006", "year": 2021, "description": "原煤燃烧排放因子", "is_active": True},
        {"code": "EF-NG", "name": "天然气排放因子", "source_type": "化石燃料", "factor_value": 2.16, "unit": "tCO2/万m³", "gas_type": "CO2", "standard": "IPCC 2006", "year": 2021, "description": "天然气燃烧排放因子", "is_active": True},
        {"code": "EF-GASOLINE", "name": "汽油排放因子", "source_type": "化石燃料", "factor_value": 2.93, "unit": "tCO2/t", "gas_type": "CO2", "standard": "IPCC 2006", "year": 2021, "description": "汽油燃烧排放因子", "is_active": True},
        {"code": "EF-DIESEL", "name": "柴油排放因子", "source_type": "化石燃料", "factor_value": 3.16, "unit": "tCO2/t", "gas_type": "CO2", "standard": "IPCC 2006", "year": 2021, "description": "柴油燃烧排放因子", "is_active": True},
        {"code": "EF-ELEC-CN", "name": "中国电网排放因子", "source_type": "电力", "factor_value": 0.5810, "unit": "tCO2/MWh", "gas_type": "CO2", "standard": "国家电网", "year": 2023, "description": "中国区域电网平均排放因子", "is_active": True},
        {"code": "EF-HEAT", "name": "蒸汽排放因子", "source_type": "热力", "factor_value": 0.11, "unit": "tCO2/GJ", "gas_type": "CO2", "standard": "IPCC 2006", "year": 2021, "description": "工业蒸汽排放因子", "is_active": True},
        {"code": "EF-ROAD", "name": "公路货运排放因子", "source_type": "运输", "factor_value": 0.000096, "unit": "tCO2/tkm", "gas_type": "CO2", "standard": "IPCC 2006", "year": 2021, "description": "公路运输排放因子", "is_active": True},
    ]

    for item in factor_data:
        f = models.EmissionFactor(**item)
        db.add(f)
    db.commit()

    today = date.today()
    emission_data = [
        {"source_id": 1, "factor_id": 1, "activity_data": 120.5, "activity_date": date(2026, 1, 15), "period_year": 2026, "period_month": 1, "department": "生产部"},
        {"source_id": 2, "factor_id": 2, "activity_data": 15.2, "activity_date": date(2026, 1, 20), "period_year": 2026, "period_month": 1, "department": "生产部"},
        {"source_id": 3, "factor_id": 3, "activity_data": 8.5, "activity_date": date(2026, 1, 10), "period_year": 2026, "period_month": 1, "department": "行政部"},
        {"source_id": 4, "factor_id": 4, "activity_data": 12.3, "activity_date": date(2026, 1, 18), "period_year": 2026, "period_month": 1, "department": "物流部"},
        {"source_id": 5, "factor_id": 5, "activity_data": 500, "activity_date": date(2026, 1, 31), "period_year": 2026, "period_month": 1, "department": "综合部"},
        {"source_id": 1, "factor_id": 1, "activity_data": 130.0, "activity_date": date(2026, 2, 15), "period_year": 2026, "period_month": 2, "department": "生产部"},
        {"source_id": 2, "factor_id": 2, "activity_data": 14.8, "activity_date": date(2026, 2, 20), "period_year": 2026, "period_month": 2, "department": "生产部"},
        {"source_id": 5, "factor_id": 5, "activity_data": 480, "activity_date": date(2026, 2, 28), "period_year": 2026, "period_month": 2, "department": "综合部"},
        {"source_id": 6, "factor_id": 6, "activity_data": 250, "activity_date": date(2026, 2, 15), "period_year": 2026, "period_month": 2, "department": "生产部"},
        {"source_id": 7, "factor_id": 7, "activity_data": 50000, "activity_date": date(2026, 2, 20), "period_year": 2026, "period_month": 2, "department": "采购部"},
        {"source_id": 1, "factor_id": 1, "activity_data": 125.5, "activity_date": date(2026, 3, 15), "period_year": 2026, "period_month": 3, "department": "生产部"},
        {"source_id": 5, "factor_id": 5, "activity_data": 520, "activity_date": date(2026, 3, 31), "period_year": 2026, "period_month": 3, "department": "综合部"},
    ]

    for item in emission_data:
        factor = db.query(models.EmissionFactor).filter(models.EmissionFactor.id == item["factor_id"]).first()
        emission_amount = round(item["activity_data"] * factor.factor_value, 4)
        d = models.EmissionData(**item, emission_amount=emission_amount)
        db.add(d)
    db.commit()

    target_data = [
        {"name": "2026年减排目标", "target_year": 2026, "baseline_year": 2025, "baseline_emission": 5000, "target_emission": 4250, "reduction_percentage": 15.0, "description": "较基准年下降15%", "status": "ongoing"},
    ]

    for item in target_data:
        t = models.ReductionTarget(**item)
        db.add(t)
    db.commit()

    print("初始化数据成功！")

except Exception as e:
    db.rollback()
    print(f"初始化数据失败: {e}")
finally:
    db.close()
