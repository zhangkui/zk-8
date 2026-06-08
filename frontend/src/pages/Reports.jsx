import React, { useEffect, useState, useRef } from 'react'
import { Row, Col, Card, Spin, Select, DatePicker } from 'antd'
import { Pie, Column, Bar, Line, Area, DualAxes } from '@antv/g2plot'
import { emissionsAPI } from '../services/api.js'

const { RangePicker } = DatePicker

export default function Reports() {
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState(null)
  const pieRef = useRef(null)
  const barRef = useRef(null)
  const lineRef = useRef(null)
  const areaRef = useRef(null)
  const donutRef = useRef(null)
  const roseRef = useRef(null)

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const sum = await emissionsAPI.summary({ year: 2026 })
      setSummary(sum)
      setTimeout(() => renderCharts(sum), 100)
    } finally { setLoading(false) }
  }

  const renderCharts = (sum) => {
    if (sum.by_category.length > 0 && pieRef.current) {
      new Pie(pieRef.current, {
        data: sum.by_category,
        angleField: 'value',
        colorField: 'name',
        radius: 0.9,
        innerRadius: 0.5,
        label: { type: 'outer', text: 'name' },
        legend: { position: 'bottom' },
        color: ['#00b96b', '#13c2c2', '#2f54eb', '#722ed1', '#faad14', '#f5222d', '#eb2f96'],
        tooltip: { formatter: (d) => ({ name: d.name, value: `${d.value} tCO₂e` }) },
        statistic: {
          title: { content: '总排放量', style: { fontSize: 14 } },
          content: { content: `${sum.total_emission.toFixed(2)} t`, style: { fontSize: 22, color: '#00b96b' } }
        }
      }).render()
    }

    if (sum.by_source.length > 0 && barRef.current) {
      new Bar(barRef.current, {
        data: sum.by_source,
        xField: 'value',
        yField: 'name',
        color: '#00b96b',
        label: { position: 'right', style: { fill: '#333' } },
        meta: { value: { alias: '排放量(tCO₂e)' } },
        tooltip: { formatter: (d) => ({ name: d.name, value: `${d.value} tCO₂e` }) },
        minBarWidth: 20
      }).render()
    }

    if (sum.by_month.length > 0 && lineRef.current) {
      const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
      new Line(lineRef.current, {
        data: sum.by_month.map(m => ({ month: months[m.month - 1] || `${m.month}月`, value: m.value })),
        xField: 'month',
        yField: 'value',
        smooth: true,
        color: '#00b96b',
        point: { size: 6, shape: 'circle', style: { fill: '#fff', stroke: '#00b96b', lineWidth: 2 } },
        label: { style: { fill: '#333', fontSize: 12 } },
        meta: { value: { alias: '排放量(tCO₂e)' } },
        tooltip: { formatter: (d) => ({ name: d.month, value: `${d.value} tCO₂e` }) }
      }).render()
    }

    if (sum.by_month.length > 0 && areaRef.current) {
      const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
      new Area(areaRef.current, {
        data: sum.by_month.map(m => ({ month: months[m.month - 1] || `${m.month}月`, value: m.value })),
        xField: 'month',
        yField: 'value',
        smooth: true,
        color: 'l(270) 0:#00b96b 1:rgba(0,185,107,0.1)',
        line: { color: '#00b96b' },
        point: false,
        meta: { value: { alias: '排放量(tCO₂e)' } }
      }).render()
    }

    if (sum.by_department.length > 0 && donutRef.current) {
      new Pie(donutRef.current, {
        data: sum.by_department,
        angleField: 'value',
        colorField: 'name',
        radius: 0.8,
        innerRadius: 0.6,
        label: { type: 'spider', text: 'name', style: { fontSize: 12 } },
        legend: { position: 'bottom' },
        color: ['#2f54eb', '#faad14', '#722ed1', '#13c2c2', '#eb2f96', '#00b96b'],
        tooltip: { formatter: (d) => ({ name: d.name, value: `${d.value} tCO₂e` }) }
      }).render()
    }

    if (sum.by_category.length > 0 && roseRef.current) {
      new Column(roseRef.current, {
        data: sum.by_category,
        xField: 'name',
        yField: 'value',
        seriesField: 'name',
        isGroup: true,
        color: ['#00b96b', '#13c2c2', '#2f54eb', '#722ed1', '#faad14', '#f5222d', '#eb2f96'],
        label: { position: 'top', style: { fill: '#333' } },
        legend: { position: 'bottom' },
        xAxis: { label: { autoRotate: false } },
        meta: { value: { alias: '排放量(tCO₂e)' } },
        tooltip: { formatter: (d) => ({ name: d.name, value: `${d.value} tCO₂e` }) }
      }).render()
    }
  }

  if (loading) return <Spin size="large" style={{ display: 'flex', justifyContent: 'center', padding: 100 }} />

  return (
    <div>
      <div className="page-header">
        <h2 style={{ margin: 0 }}>📈 图表报表</h2>
        <div>
          <Select defaultValue={2026} style={{ width: 120, marginRight: 12 }} options={[
            { value: 2024, label: '2024年' },
            { value: 2025, label: '2025年' },
            { value: 2026, label: '2026年' }
          ]} />
          <RangePicker picker="month" />
        </div>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="① 排放分类占比（环形图）">
            <div ref={pieRef} className="chart-container" />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="② 部门排放分布（环形图）">
            <div ref={donutRef} className="chart-container" />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="③ 月度排放趋势（折线图）">
            <div ref={lineRef} className="chart-container" />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="④ 月度排放趋势（面积图）">
            <div ref={areaRef} className="chart-container" />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="⑤ TOP10 排放源（柱状图）">
            <div ref={roseRef} className="chart-container" />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="⑥ 排放源排行（条形图）">
            <div ref={barRef} className="chart-container" />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
