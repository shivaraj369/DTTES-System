import React, { useState, useEffect } from 'react';
import {
  Layout,
  Card,
  Row,
  Col,
  Menu,
  Avatar,
  Dropdown,
  Badge,
  Spin,
  Button,
  Space,
  Drawer,
  Statistic,
} from 'antd';
import {
  LogoutOutlined,
  MenuOutlined,
  UserOutlined,
  CarOutlined,
  FileTextOutlined,
  BarChartOutlined,
  DashboardOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import VehicleVerification from './VehicleVerification';
import DailyMetrics from './DailyMetrics';
import ChallanHistory from './ChallanHistory';
import './OfficerDashboard.scss';

const { Header, Content, Sider } = Layout;

interface Officer {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  station_id: string;
  role: string;
}

interface DashboardData {
  vehiclesChecked: number;
  finesGenerated: number;
  finesCollected: number;
  averageFinePerVehicle: number;
  totalChallansPending: number;
}

const OfficerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [officer, setOfficer] = useState<Officer | null>(null);
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('user');
    const userRole = localStorage.getItem('userRole');

    if (!userData || userRole !== 'POLICE') {
      navigate('/officer/login');
      return;
    }

    const user = JSON.parse(userData);
    setOfficer(user);

    // Fetch dashboard stats
    fetchDashboardStats();

    // Set up resize listener for mobile
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    setLoading(false);

    return () => window.removeEventListener('resize', handleResize);
  }, [navigate]);

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/officers/dashboard-stats`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userRole');
    navigate('/officer/login');
  };

  const userMenu = (
    <Menu>
      <Menu.Item key="profile" icon={<UserOutlined />}>
        Profile
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item key="logout" icon={<LogoutOutlined />} onClick={handleLogout}>
        Logout
      </Menu.Item>
    </Menu>
  );

  const sidebarMenu = (
    <Menu
      mode="inline"
      selectedKeys={[activeTab]}
      onClick={(e) => setActiveTab(e.key)}
      style={{ border: 'none' }}
    >
      <Menu.Item key="overview" icon={<DashboardOutlined />}>
        Dashboard Overview
      </Menu.Item>
      <Menu.Item key="vehicle" icon={<CarOutlined />}>
        Verify Vehicle
      </Menu.Item>
      <Menu.Item key="history" icon={<FileTextOutlined />}>
        Challan History
      </Menu.Item>
      <Menu.Item key="stats" icon={<BarChartOutlined />}>
        Daily Metrics
      </Menu.Item>
    </Menu>
  );

  if (loading || !officer) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Layout className="officer-dashboard-layout" style={{ minHeight: '100vh' }}>
      {/* Header */}
      <Header className="officer-header">
        <div className="header-left">
          {isMobile && (
            <Button
              type="text"
              icon={<MenuOutlined />}
              onClick={() => setDrawerVisible(true)}
              style={{ color: 'white', fontSize: '18px' }}
            />
          )}
          <h2 style={{ color: 'white', margin: '0 20px 0 10px', fontSize: '20px', fontWeight: 'bold' }}>
            🚦 STTES Officer Portal
          </h2>
        </div>

        <div className="header-right">
          <Dropdown menu={{ items: userMenu as any }} trigger={['click']}>
            <Space style={{ cursor: 'pointer', color: 'white' }}>
              <Avatar size={40} icon={<UserOutlined />} />
              <span>
                {officer.first_name} {officer.last_name}
              </span>
            </Space>
          </Dropdown>
        </div>
      </Header>

      <Layout>
        {/* Sidebar */}
        {!isMobile && (
          <Sider width={250} className="officer-sider" style={{ background: '#f5f5f5' }}>
            {sidebarMenu}
          </Sider>
        )}

        {/* Mobile Drawer */}
        {isMobile && (
          <Drawer
            title="Navigation"
            placement="left"
            onClose={() => setDrawerVisible(false)}
            open={drawerVisible}
          >
            {sidebarMenu}
          </Drawer>
        )}

        {/* Main Content */}
        <Content className="officer-content">
          {activeTab === 'overview' && (
            <div className="content-section">
              <Card
                title="Daily Performance Overview"
                className="overview-card"
                style={{ marginBottom: '20px' }}
              >
                <Row gutter={[20, 20]}>
                  <Col xs={24} sm={12} md={6}>
                    <Statistic
                      title="Vehicles Checked"
                      value={dashboardData?.vehiclesChecked || 0}
                      prefix={<CarOutlined />}
                      valueStyle={{ color: '#2563eb' }}
                    />
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Statistic
                      title="Fines Generated"
                      value={dashboardData?.finesGenerated || 0}
                      prefix={<FileTextOutlined />}
                      valueStyle={{ color: '#ef4444' }}
                    />
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Statistic
                      title="Fines Collected"
                      value={`₹${(dashboardData?.finesCollected || 0).toLocaleString()}`}
                      valueStyle={{ color: '#10b981' }}
                    />
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Statistic
                      title="Average Fine"
                      value={`₹${(dashboardData?.averageFinePerVehicle || 0).toLocaleString()}`}
                      valueStyle={{ color: '#f59e0b' }}
                    />
                  </Col>
                </Row>
              </Card>

              <Row gutter={[20, 20]}>
                <Col xs={24} md={12}>
                  <Card className="action-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('vehicle')}>
                    <CarOutlined style={{ fontSize: '32px', color: '#2563eb', marginBottom: '12px' }} />
                    <h3>Verify Vehicle</h3>
                    <p>Enter vehicle number to check documents and generate challans</p>
                  </Card>
                </Col>
                <Col xs={24} md={12}>
                  <Card className="action-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('history')}>
                    <FileTextOutlined style={{ fontSize: '32px', color: '#ef4444', marginBottom: '12px' }} />
                    <h3>Challan History</h3>
                    <p>View all generated challans and their payment status</p>
                  </Card>
                </Col>
              </Row>
            </div>
          )}

          {activeTab === 'vehicle' && <VehicleVerification />}
          {activeTab === 'history' && <ChallanHistory />}
          {activeTab === 'stats' && <DailyMetrics />}
        </Content>
      </Layout>
    </Layout>
  );
};

export default OfficerDashboard;
