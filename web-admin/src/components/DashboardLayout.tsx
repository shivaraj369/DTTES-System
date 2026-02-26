import React, { useState, useEffect } from 'react';
import {
  Layout,
  Menu,
  Button,
  Space,
  Dropdown,
  Avatar,
  MenuProps,
} from 'antd';
import {
  BarChartOutlined,
  AlertOutlined,
  LogoutOutlined,
  LineChartOutlined,
  FileTextOutlined,
  CarOutlined,
  AuditOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../services/authService';
import './Dashboard.scss';

const { Header, Sider, Content } = Layout;

interface LayoutProps {
  children?: React.ReactNode;
}

export const DashboardLayout: React.FC<LayoutProps> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const menuItems: MenuProps['items'] = [
    {
      key: 'dashboard',
      icon: <BarChartOutlined />,
      label: 'Dashboard',
      onClick: () => navigate('/dashboard'),
    },
    {
      key: 'analytics',
      icon: <LineChartOutlined />,
      label: 'Analytics',
      onClick: () => navigate('/analytics'),
    },
    {
      key: 'vehicle',
      icon: <CarOutlined />,
      label: 'Vehicle Verification',
      onClick: () => navigate('/vehicle-verification'),
    },
    {
      key: 'suspicious',
      icon: <AlertOutlined />,
      label: 'Suspicious Activities',
      onClick: () => navigate('/suspicious-activities'),
    },
    {
      key: 'challans',
      icon: <FileTextOutlined />,
      label: 'Challans',
      onClick: () => navigate('/challans'),
    },
    {
      key: 'behavioral-analytics',
      icon: <AuditOutlined />,
      label: 'Officer Analytics',
      onClick: () => navigate('/behavioral-analytics'),
    },
  ];

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      onClick: () => {
        logout();
        navigate('/login');
      },
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        style={{ background: '#1f1f1f' }}
      >
        <div style={{ padding: '16px', color: 'white', fontSize: '18px', fontWeight: 'bold' }}>
          {collapsed ? 'DT' : 'DTTES'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          items={menuItems}
          style={{ background: '#1f1f1f' }}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: '#fff',
            padding: '0 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <Button
            type="text"
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: '16px' }}
          >
            ☰
          </Button>

          <Dropdown menu={{ items: userMenuItems }} trigger={['click']}>
            <Space style={{ cursor: 'pointer' }}>
              <Avatar size="large" style={{ backgroundColor: '#87d068' }}>
                {user?.firstName?.charAt(0)}
              </Avatar>
              <span>{user?.email}</span>
            </Space>
          </Dropdown>
        </Header>

        <Content style={{ padding: '24px', background: '#f0f2f5' }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default DashboardLayout;
