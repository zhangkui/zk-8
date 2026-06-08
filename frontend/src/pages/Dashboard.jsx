import React, { useEffect, useState, useRef } from 'react'
import { Row, Col, Card, Statistic, Spin } from 'antd'
import { RiseOutlined, FallOutlined, EnvironmentOutlined, ThunderboltOutlined } from '@ant-design/icons'
import { Pie, Column, Line } from '@antv/g2plot'
import { emissionsAPI, targetsAPI } from '../services/api.js'

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState(null)
  const [targets, setTargets] = useState([])
  const pieRef = useRef(null)
  const colRef = useRef(null)
  const lineRef = useRef(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [sum, tgts] = await Promise.all([
        emissionsAPI.summary({ year: 2026 }),
        targetsAPI.list()
      ])
      setSummary(sum)
      setTargets(tgts)
      setTimeout(() => renderCharts(sum), 100)
    } finally {
      setLoading(false)
    }
  }

  const renderCharts = (sum) => {
    if (sum.by_category.length > 0 && pieRef.current) {
      new Pie(pieRef.current, {
        data: sum.by_category,
        angleField: 'value',
        colorField: 'name',
        radius: 0.9,
        label: { text: 'name', style: { fontSize: 11 } },
        legend: { position: 'bottom' },
        color: ['#00b96b', '#13c2c2', '#2f54eb', '#722ed1', '#faad14', '#f5222d'],
        tooltip: { formatter: (d) => ({ name: d.name, value: `${d.value} tCO₂e` }) }
      }).render()
    }

    if (sum.by_source.length > 0 && colRef.current) {
      new Column(colRef.current, {
        data: sum.by_source,
        xField: 'name',
        yField: 'value',
        color: '#00b96b',
        label: { position: 'top', style: { fill: '#333' } },
        xAxis: { label: { autoHide: true, autoRotate: false } },
        meta: { value: { alias: '排放量(tCO₂e)' } },
        tooltip: { formatter: (d) => ({ name: d.name, value: `${d.value} tCO₂e` }) }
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
        point: { size: 5, shape: 'circle' },
        label: { style: { fill: '#333' } },
        meta: { value: { alias: '排放量(tCO₂e)' } },
        tooltip: { formatter: (d) => ({ name: d.month, value: `${d.value} tCO₂e` }) }
      }).render()
    }
  }

  if (loading) return <Spin size="large" style={{ display: 'flex', justifyContent: 'center', padding: 100 }} />

  const currentTarget = targets[0]
  const progress = currentTarget ? Math.min(100, Math.max(0, ((currentTarget.baseline_emission - (summary?.total_emission || 0)) / (currentTarget.baseline_emission - currentTarget.target_emission)) * 100)) : 0

  return (
    <div>
      <div className="page-header">
        <h2 style={{ margin: 0 }}>📊 数据看板</h2>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="年度总排放"
              value={summary?.total_emission || 0}
              precision={2}
              suffix="tCO₂e"
              prefix={<EnvironmentOutlined />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="基准排放"
              value={currentTarget?.baseline_emission || 0}
              precision={2}
              suffix="tCO₂e"
              prefix={<ThunderboltOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="目标减排"
              value={currentTarget?.reduction_percentage || 0}
              precision={1}
              suffix="%"
              prefix={<FallOutlined />}
              valueStyle={{ color: '#00b96b' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="完成进度"
              value={progress}
              precision={1}
              suffix="%"
              prefix={<RiseOutlined />}
              valueStyle={{ color: progress >= 100 ? '#00b96b' : '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="排放分类占比">
            <div ref={pieRef} className="chart-container" />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="月度排放趋势">
            <div ref={lineRef} className="chart-container" />
          </Card>
        </Col>
        <Col span={24}>
          <Card title="TOP10 排放源">
            <div ref={colRef} className="chart-container" />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
