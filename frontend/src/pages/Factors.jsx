import React, { useEffect, useState } from 'react'
import { Table, Button, Space, Modal, Form, Input, InputNumber, Select, Switch, message, Popconfirm, Tag } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { factorsAPI } from '../services/api.js'

export default function Factors() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const list = await factorsAPI.list()
      setData(list)
    } finally { setLoading(false) }
  }

  const handleAdd = () => {
    setEditing(null)
    form.resetFields()
    form.setFieldsValue({ gas_type: 'CO2', is_active: true })
    setModalOpen(true)
  }

  const handleEdit = (record) => {
    setEditing(record)
    form.setFieldsValue(record)
    setModalOpen(true)
  }

  const handleDelete = async (id) => {
    await factorsAPI.remove(id)
    message.success('删除成功')
    loadData()
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editing) {
        await factorsAPI.update(editing.id, values)
        message.success('更新成功')
      } else {
        await factorsAPI.create(values)
        message.success('创建成功')
      }
      setModalOpen(false)
      loadData()
    } catch (e) { console.error(e) }
  }

  const columns = [
    { title: '编码', dataIndex: 'code', width: 120 },
    { title: '名称', dataIndex: 'name', width: 180 },
    { title: '来源类型', dataIndex: 'source_type', width: 120 },
    {
      title: '排放因子', dataIndex: 'factor_value', width: 120,
      render: (v, r) => <span style={{ color: '#00b96b', fontWeight: 'bold' }}>{v}</span>
    },
    { title: '单位', dataIndex: 'unit', width: 140 },
    {
      title: '温室气体', dataIndex: 'gas_type', width: 100,
      render: (v) => <Tag color="green">{v}</Tag>
    },
    { title: '标准来源', dataIndex: 'standard', width: 120 },
    { title: '年度', dataIndex: 'year', width: 80 },
    {
      title: '状态', dataIndex: 'is_active', width: 80,
      render: (v) => v ? '启用' : '停用'
    },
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
        <h2 style={{ margin: 0 }}>📋 因子库管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增排放因子</Button>
      </div>

      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={data}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 1200 }}
      />

      <Modal
        title={editing ? '编辑排放因子' : '新增排放因子'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item name="code" label="因子编码" rules={[{ required: true }]}>
            <Input placeholder="如 EF-COAL" />
          </Form.Item>
          <Form.Item name="name" label="因子名称" rules={[{ required: true }]}>
            <Input placeholder="如 煤炭排放因子" />
          </Form.Item>
          <Form.Item name="source_type" label="来源类型" rules={[{ required: true }]}>
            <Select options={[
              { value: '化石燃料', label: '化石燃料' },
              { value: '电力', label: '电力' },
              { value: '热力', label: '热力' },
              { value: '运输', label: '运输' },
              { value: '工业过程', label: '工业过程' }
            ]} />
          </Form.Item>
          <Form.Item name="factor_value" label="排放因子数值" rules={[{ required: true }]}>
            <InputNumber step="0.0001" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="unit" label="单位" rules={[{ required: true }]}>
            <Input placeholder="如 tCO2/t" />
          </Form.Item>
          <Form.Item name="gas_type" label="温室气体类型">
            <Select options={[
              { value: 'CO2', label: 'CO2 二氧化碳' },
              { value: 'CH4', label: 'CH4 甲烷' },
              { value: 'N2O', label: 'N2O 氧化亚氮' }
            ]} />
          </Form.Item>
          <Form.Item name="standard" label="标准来源">
            <Input placeholder="如 IPCC 2006" />
          </Form.Item>
          <Form.Item name="year" label="适用年度">
            <InputNumber min={2000} max={2030} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="is_active" label="是否启用" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
