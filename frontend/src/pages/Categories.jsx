import React, { useEffect, useState } from 'react'
import { Tree, Table, Button, Space, Modal, Form, Input, InputNumber, Select, message, Popconfirm } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { categoriesAPI } from '../services/api.js'

export default function Categories() {
  const [treeData, setTreeData] = useState([])
  const [flatList, setFlatList] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [tree, list] = await Promise.all([categoriesAPI.tree(), categoriesAPI.list()])
      setTreeData(tree)
      setFlatList(list)
    } finally { setLoading(false) }
  }

  const handleAdd = () => {
    setEditing(null)
    form.resetFields()
    setModalOpen(true)
  }

  const handleEdit = (record) => {
    setEditing(record)
    form.setFieldsValue(record)
    setModalOpen(true)
  }

  const handleDelete = async (id) => {
    await categoriesAPI.remove(id)
    message.success('删除成功')
    loadData()
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editing) {
        await categoriesAPI.update(editing.id, values)
        message.success('更新成功')
      } else {
        await categoriesAPI.create(values)
        message.success('创建成功')
      }
      setModalOpen(false)
      loadData()
    } catch (e) { console.error(e) }
  }

  const columns = [
    { title: '编码', dataIndex: 'code', width: 120 },
    { title: '名称', dataIndex: 'name', width: 180 },
    { title: '层级', dataIndex: 'level', width: 80 },
    { title: '描述', dataIndex: 'description' },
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
        <h2 style={{ margin: 0 }}>🗂 排放源分类管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增分类</Button>
      </div>

      <div style={{ display: 'flex', gap: 16 }}>
        <div style={{ width: 300, background: '#fafafa', padding: 16, borderRadius: 8, height: 'fit-content' }}>
          <h4 style={{ marginTop: 0 }}>分类树</h4>
          <Tree
            treeData={treeData.map(t => ({
              title: `${t.code} - ${t.name}`,
              key: t.id,
              children: t.children?.map(c => ({ title: `${c.code} - ${c.name}`, key: c.id }))
            }))}
            defaultExpandAll
          />
        </div>
        <div style={{ flex: 1 }}>
          <Table
            rowKey="id"
            loading={loading}
            columns={columns}
            dataSource={flatList}
            pagination={{ pageSize: 10 }}
          />
        </div>
      </div>

      <Modal
        title={editing ? '编辑分类' : '新增分类'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item name="code" label="分类编码" rules={[{ required: true }]}>
            <Input placeholder="如 SCOPE1" />
          </Form.Item>
          <Form.Item name="name" label="分类名称" rules={[{ required: true }]}>
            <Input placeholder="如 直接排放" />
          </Form.Item>
          <Form.Item name="level" label="层级" rules={[{ required: true }]}>
            <InputNumber min={1} max={3} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="parent_id" label="父分类">
            <Select
              allowClear
              placeholder="选择父分类（可选）"
              options={flatList.map(c => ({ value: c.id, label: `${c.code} - ${c.name}` }))}
            />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
