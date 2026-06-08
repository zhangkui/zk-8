import React, { useEffect, useState, useRef } from 'react'
import { Table, Button, Space, Modal, Form, Input, InputNumber, Progress, Card, Row, Col, message, Popconfirm, Tag, Select } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, FlagOutlined, RiseOutlined } from '@ant-design/icons'
import { Gauge } from '@antv/g2plot'
import { targetsAPI } from '../services/api.js'

export default function Targets() {
  const [data, setData] = useState([])
  const [progressList, setProgressList] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form] = Form.useForm()
  const gaugeRefs = useRef([])

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const list = await targetsAPI.list()
      setData(list)
      const progresses = []
      for (const t of list) {
        const p = await targetsAPI.progress(t.id)
        progresses.push(p)
      }
      setProgressList(progresses)
      setTimeout(() => renderGauges(progresses), 100)
    } finally { setLoading(false) }
  }

  const renderGauges = (progresses) => {
    progresses.forEach((p, idx) => {
      if (gaugeRefs.current[idx]) {
        gaugeRefs.current[idx].innerHTML = ''
        new Gauge(gaugeRefs.current[idx], {
          percent: Math.min(1, Math.max(0, p.progress_percent / 100)),
          range: { color: 'l(0) 0:#f5222d 0.5:#faad14 1:#00b96b' },
          indicator: {
            pointer: { style: { stroke: '#00b96b' } },
            pin: { style: { stroke: '#00b96b' } }
          },
          statistic: {
            title: { style: { fontSize: 14 } },
            content: {
              style: { fontSize: 24, color: p.progress_percent >= 100 ? '#00b96b' : '#faad14' }
            }
          }
        }).render()
      }
    })
  }

  const handleAdd = () => {
    setEditing(null)
    form.resetFields()
    form.setFieldsValue({ status: 'ongoing' })
    setModalOpen(true)
  }

  const handleEdit = (record) => {
    setEditing(record)
    form.setFieldsValue(record)
    setModalOpen(true)
  }

  const handleDelete = async (id) => {
    await targetsAPI.remove(id)
    message.success('删除成功')
    loadData()
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editing) {
        await targetsAPI.update(editing.id, values)
        message.success('更新成功')
      } else {
        await targetsAPI.create(values)
        message.success('创建成功')
      }
      setModalOpen(false)
      loadData()
    } catch (e) { console.error(e) }
  }

  const columns = [
    { title: '目标名称', dataIndex: 'name', width: 180 },
    { title: '基准年', dataIndex: 'baseline_year', width: 100 },
    { title: '目标年', dataIndex: 'target_year', width: 100 },
    { title: '基准排放(tCO₂e)', dataIndex: 'baseline_emission', width: 140, align: 'right' },
    { title: '目标排放(tCO₂e)', dataIndex: 'target_emission', width: 140, align: 'right' },
    { title: '减排率', dataIndex: 'reduction_percentage', width: 100, align: 'right',
      render: (v) => <Tag color="green">{v}%</Tag>
    },
    {
      title: '状态', dataIndex: 'status', width: 100,
      render: (v) => {
        const map = { ongoing: { text: '进行中', color: 'blue' }, achieved: { text: '已达成', color: 'green' }, pending: { text: '未开始', color: 'default' } }
        return <Tag color={map[v]?.color}>{map[v]?.text || v}</Tag>
      }
    },
    {
      title: '操作', width: 150, render: (_, r) => (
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
        <h2 style={{ margin: 0 }}>🎯 减排目标跟踪</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增目标</Button>
      </div>

      {progressList.length > 0 && (
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          {progressList.map((p, idx) => (
            <Col xs={24} lg={12} key={p.target_id}>
              <Card title={<span><FlagOutlined /> {p.target_name}</span>}>
                <Row gutter={16}>
                  <Col span={10}>
                    <div ref={el => gaugeRefs.current[idx] = el} style={{ height: 200 }} />
                  </Col>
                  <Col span={14}>
                    <div style={{ paddingTop: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                        <span>基准排放 ({p.baseline_year}年)</span>
                        <strong>{p.baseline_emission} tCO₂e</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                        <span>目标排放 ({p.target_year}年)</span>
                        <strong style={{ color: '#00b96b' }}>{p.target_emission} tCO₂e</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                        <span>当前排放</span>
                        <strong style={{ color: '#f5222d' }}>{p.current_emission} tCO₂e</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                        <span>需减排量</span>
                        <strong>{p.reduction_needed} tCO₂e</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                        <span><RiseOutlined /> 已减排</span>
                        <strong style={{ color: '#00b96b' }}>{p.reduced_amount} tCO₂e</strong>
                      </div>
                      <Progress
                        percent={Math.min(100, p.progress_percent)}
                        strokeColor={p.progress_percent >= 100 ? '#00b96b' : '#faad14'}
                        size="small"
                      />
                      <div style={{ textAlign: 'right', marginTop: 8, color: p.progress_percent >= 100 ? '#00b96b' : '#faad14', fontWeight: 'bold' }}>
                        完成进度: {p.progress_percent}%
                      </div>
                    </div>
                  </Col>
                </Row>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <Card title="目标管理列表">
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={data}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editing ? '编辑减排目标' : '新增减排目标'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        okText="确定"
        cancelText="取消"
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="目标名称" rules={[{ required: true }]}>
            <Input placeholder="如 2026年减排目标" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="baseline_year" label="基准年度" rules={[{ required: true }]}>
                <InputNumber min={2000} max={2050} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="target_year" label="目标年度" rules={[{ required: true }]}>
                <InputNumber min={2000} max={2050} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="baseline_emission" label="基准排放量(tCO₂e)" rules={[{ required: true }]}>
                <InputNumber min={0} step="0.01" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="target_emission" label="目标排放量(tCO₂e)" rules={[{ required: true }]}>
                <InputNumber min={0} step="0.01" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="reduction_percentage" label="目标减排率(%)" rules={[{ required: true }]}>
            <InputNumber min={0} max={100} step="0.1" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select options={[
              { value: 'pending', label: '未开始' },
              { value: 'ongoing', label: '进行中' },
              { value: 'achieved', label: '已达成' }
            ]} />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
