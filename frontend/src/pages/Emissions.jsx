import React, { useEffect, useState } from 'react'
import {
  Table, Button, Space, Modal, Form, Input, InputNumber, Select, DatePicker,
  Row, Col, Card, Statistic, message, Popconfirm, Tag
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, CalculatorOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { emissionsAPI, sourcesAPI, factorsAPI } from '../services/api.js'

export default function Emissions() {
  const [data, setData] = useState([])
  const [sources, setSources] = useState([])
  const [factors, setFactors] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [calcResult, setCalcResult] = useState(null)
  const [form] = Form.useForm()
  const [calcForm] = Form.useForm()

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [list, srcs, fcts, sum] = await Promise.all([
        emissionsAPI.list(),
        sourcesAPI.list(),
        factorsAPI.list(),
        emissionsAPI.summary({ year: 2026 })
      ])
      setData(list)
      setSources(srcs)
      setFactors(fcts)
      setSummary(sum)
    } finally { setLoading(false) }
  }

  const handleAdd = () => {
    setEditing(null)
    form.resetFields()
    form.setFieldsValue({
      period_year: dayjs().year(),
      period_month: dayjs().month() + 1,
      activity_date: dayjs()
    })
    setModalOpen(true)
  }

  const handleEdit = (record) => {
    setEditing(record)
    form.setFieldsValue({
      ...record,
      activity_date: dayjs(record.activity_date)
    })
    setModalOpen(true)
  }

  const handleDelete = async (id) => {
    await emissionsAPI.remove(id)
    message.success('删除成功')
    loadData()
  }

  const handleCalculate = async () => {
    try {
      const { source_id, factor_id, activity_data } = await calcForm.validateFields()
      const result = await emissionsAPI.calculate({ source_id, factor_id, activity_data })
      setCalcResult(result)
    } catch (e) { console.error(e) }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const payload = {
        ...values,
        activity_date: values.activity_date.format('YYYY-MM-DD')
      }
      if (editing) {
        await emissionsAPI.update(editing.id, payload)
        message.success('更新成功')
      } else {
        await emissionsAPI.create(payload)
        message.success('创建成功')
      }
      setModalOpen(false)
      loadData()
    } catch (e) { console.error(e) }
  }

  const columns = [
    {
      title: '日期', dataIndex: 'activity_date', width: 110,
      render: (v) => dayjs(v).format('YYYY-MM-DD')
    },
    { title: '周期', width: 100, render: (_, r) => `${r.period_year}年${r.period_month}月` },
    {
      title: '排放源', dataIndex: 'source_id', width: 140,
      render: (id) => sources.find(s => s.id === id)?.name || '-'
    },
    {
      title: '因子', dataIndex: 'factor_id', width: 140,
      render: (id) => factors.find(f => f.id === id)?.name || '-'
    },
    { title: '活动数据', dataIndex: 'activity_data', width: 100, align: 'right' },
    {
      title: '排放量(tCO₂e)', dataIndex: 'emission_amount', width: 140, align: 'right',
      render: (v) => <span style={{ color: '#f5222d', fontWeight: 'bold' }}>{v}</span>
    },
    { title: '部门', dataIndex: 'department', width: 100 },
    {
      title: '操作', width: 150, fixed: 'right', render: (_, r) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(r)}>编辑</Button>
          <Popconfirm title="确定删除？" onConfirm={() => handleDelete(r.id)}>
            <Button size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div>
      <div className="page-header">
        <h2 style={{ margin: 0 }}>🧮 碳排放核算与汇总</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增核算记录</Button>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="年度总排放量"
              value={summary?.total_emission || 0}
              precision={2}
              suffix="tCO₂e"
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="核算记录数" value={data.length} suffix="条" />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="排放源数量" value={sources.length} suffix="个" />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="在用因子" value={factors.filter(f => f.is_active).length} suffix="个" />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={10}>
          <Card title={<span><CalculatorOutlined /> 在线核算计算器</span>}>
            <Form form={calcForm} layout="vertical">
              <Form.Item name="source_id" label="选择排放源" rules={[{ required: true }]}>
                <Select options={sources.map(s => ({ value: s.id, label: `${s.name} (${s.unit})` }))} />
              </Form.Item>
              <Form.Item name="factor_id" label="选择排放因子" rules={[{ required: true }]}>
                <Select options={factors.map(f => ({ value: f.id, label: `${f.name} (${f.unit})` }))} />
              </Form.Item>
              <Form.Item name="activity_data" label="活动数据量" rules={[{ required: true }]}>
                <InputNumber min={0} step="0.01" style={{ width: '100%' }} />
              </Form.Item>
              <Button type="primary" onClick={handleCalculate} icon={<CalculatorOutlined />}>开始计算</Button>
              {calcResult && (
                <div style={{ marginTop: 16, padding: 16, background: '#f6ffed', borderRadius: 8, border: '1px solid #b7eb8f' }}>
                  <div style={{ fontWeight: 'bold', marginBottom: 8 }}>计算结果</div>
                  <div>排放源: {calcResult.source_name}</div>
                  <div>因子数值: {calcResult.factor_value} {calcResult.unit.split('/')[1]}</div>
                  <div>活动数据: {calcResult.activity_data}</div>
                  <div style={{ fontSize: 18, color: '#00b96b', fontWeight: 'bold', marginTop: 8 }}>
                    排放量: {calcResult.emission_amount} {calcResult.unit.split('/')[0]}
                  </div>
                </div>
              )}
            </Form>
          </Card>
        </Col>
        <Col xs={24} lg={14}>
          <Card title="部门排放分布">
            {summary?.by_department?.map(d => (
              <div key={d.name} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Tag color="blue">{d.name}</Tag>
                  <span style={{ fontWeight: 'bold' }}>{d.value} tCO₂e</span>
                </div>
                <div style={{ height: 12, background: '#f0f0f0', borderRadius: 6, overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      background: 'linear-gradient(90deg, #00b96b, #52c41a)',
                      width: `${summary?.total_emission ? (d.value / summary.total_emission) * 100 : 0}%`,
                      borderRadius: 6
                    }}
                  />
                </div>
              </div>
            ))}
          </Card>
        </Col>
      </Row>

      <Card title="核算记录明细">
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={data}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 1100 }}
        />
      </Card>

      <Modal
        title={editing ? '编辑核算记录' : '新增核算记录'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        okText="确定"
        cancelText="取消"
        width={600}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="source_id" label="排放源" rules={[{ required: true }]}>
                <Select options={sources.map(s => ({ value: s.id, label: s.name }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="factor_id" label="排放因子" rules={[{ required: true }]}>
                <Select options={factors.map(f => ({ value: f.id, label: f.name }))} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="activity_data" label="活动数据" rules={[{ required: true }]}>
                <InputNumber min={0} step="0.01" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="activity_date" label="活动日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="period_year" label="年度" rules={[{ required: true }]}>
                <InputNumber min={2000} max={2050} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="period_month" label="月份" rules={[{ required: true }]}>
                <InputNumber min={1} max={12} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="department" label="责任部门">
                <Input placeholder="如 生产部" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
