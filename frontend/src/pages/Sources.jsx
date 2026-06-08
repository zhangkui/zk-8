import React, { useEffect, useState } from 'react'
import { Table, Button, Space, Modal, Form, Input, Select, Switch, message, Popconfirm } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { sourcesAPI, categoriesAPI } from '../services/api.js'

export default function Sources() {
  const [data, setData] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [list, cats] = await Promise.all([sourcesAPI.list(), categoriesAPI.list()])
      setData(list)
      setCategories(cats)
    } finally { setLoading(false) }
  }

  const handleAdd = () => {
    setEditing(null)
    form.resetFields()
    form.setFieldsValue({ is_active: true })
    setModalOpen(true)
  }

  const handleEdit = (record) => {
    setEditing(record)
    form.setFieldsValue(record)
    setModalOpen(true)
  }

  const handleDelete = async (id) => {
    await sourcesAPI.remove(id)
    message.success('删除成功')
    loadData()
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editing) {
        await sourcesAPI.update(editing.id, values)
        message.success('更新成功')
      } else {
        await sourcesAPI.create(values)
        message.success('创建成功')
      }
      setModalOpen(false)
      loadData()
    } catch (e) { console.error(e) }
  }

  const columns = [
    { title: '编码', dataIndex: 'code', width: 120 },
    { title: '名称', dataIndex: 'name', width: 160 },
    {
      title: '分类', dataIndex: 'category_id', width: 180,
      render: (id) => categories.find(c => c.id === id)?.name || '-'
    },
    { title: '单位', dataIndex: 'unit', width: 100 },
    { title: '描述', dataIndex: 'description', ellipsis: true },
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
        <h2 style={{ margin: 0 }}>🏭 排放源管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增排放源</Button>
      </div>

      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={data}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 1000 }}
      />

      <Modal
        title={editing ? '编辑排放源' : '新增排放源'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item name="code" label="排放源编码" rules={[{ required: true }]}>
            <Input placeholder="如 COAL" />
          </Form.Item>
          <Form.Item name="name" label="排放源名称" rules={[{ required: true }]}>
            <Input placeholder="如 煤炭燃烧" />
          </Form.Item>
          <Form.Item name="category_id" label="分类" rules={[{ required: true }]}>
            <Select options={categories.map(c => ({ value: c.id, label: `${c.code} - ${c.name}` }))} />
          </Form.Item>
          <Form.Item name="unit" label="计量单位" rules={[{ required: true }]}>
            <Input placeholder="如 吨、万千瓦时" />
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
