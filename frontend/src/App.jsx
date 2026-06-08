import React from 'react'
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu } from 'antd'
import {
  DashboardOutlined,
  DatabaseOutlined,
  ThunderboltOutlined,
  BarChartOutlined,
  FlagOutlined,
  AppstoreOutlined,
} from '@ant-design/icons'
import Dashboard from './pages/Dashboard.jsx'
import Categories from './pages/Categories.jsx'
import Sources from './pages/Sources.jsx'
import Factors from './pages/Factors.jsx'
import Emissions from './pages/Emissions.jsx'
import Reports from './pages/Reports.jsx'
import Targets from './pages/Targets.jsx'

const { Header, Sider, Content } = Layout

function App() {
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems = [
    { key: '/dashboard', icon: <DashboardOutlined />, label: '数据看板' },
    { key: '/categories', icon: <AppstoreOutlined />, label: '排放源分类' },
    { key: '/sources', icon: <DatabaseOutlined />, label: '排放源管理' },
    { key: '/factors', icon: <ThunderboltOutlined />, label: '因子库管理' },
    { key: '/emissions', icon: <DatabaseOutlined />, label: '碳排放核算' },
    { key: '/reports', icon: <BarChartOutlined />, label: '图表报表' },
    { key: '/targets', icon: <FlagOutlined />, label: '减排目标跟踪' },
  ]

  return (
    <Layout className="layout">
      <Sider theme="dark" width={220}>
        <div className="logo">🌱 碳核算系统</div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout className="site-layout">
        <Header className="site-layout-background" style={{ padding: '0 24px', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0 }}>企业碳排放核算与报告可视化平台</h2>
          <span style={{ color: '#888' }}>{new Date().toLocaleDateString('zh-CN')}</span>
        </Header>
        <Content className="site-layout-background">
          <div className="content-wrapper">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/sources" element={<Sources />} />
              <Route path="/factors" element={<Factors />} />
              <Route path="/emissions" element={<Emissions />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/targets" element={<Targets />} />
            </Routes>
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}

export default App
