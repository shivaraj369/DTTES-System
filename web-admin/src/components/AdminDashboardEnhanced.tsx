import React, { useState, useEffect } from 'react';
import {
  Layout,
  Menu,
  Avatar,
  Dropdown,
  Button,
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Tag,
  Spin,
  Alert,
  Empty,
  Space,
  Drawer,
  Tabs,
} from 'antd';
import {
  DashboardOutlined,
  BarChartOutlined,
  UserOutlined,
  LogoutOutlined,
  AlertOutlined,
  MenuOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboardEnhanced.scss';

const { Header, Content, Sider } = Layout;

interface OfficerPerformance {
  id: string;
  name: string;
  totalChallans: number;
  totalCollected: number;
  collectionRate: number;
  riskScore: number;
  suspiciousPatterns: number;
}

interface SuspiciousActivity {
  officerId: string;
  officerName: string;
  patternType: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  detectedAt: string;
}

interface AdminDashboardData {
  totalChallans: number;
  totalCollection: number;
  averageFine: number;
  officerCount: number;
  highRiskOfficers: number;
  alertsToday: number;
  officerPerformance: OfficerPerformance[];
  suspiciousActivities: SuspiciousActivity[];
  violationBreakdown: Array<{ type: string; count: number }>;
  trendData: Array<{ date: string; challans: number; collection: number }>;
}

const AdminDashboardEnhanced: React.FC = () => {
  const navigate = useNavigate();
  const [adminData, setAdminData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [admin, setAdmin] = useState<any>(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    const userRole = localStorage.getItem('userRole');

    if (!userData || userRole !== 'ADMIN') {
      navigate('/login');
      return;
    }

    setAdmin(JSON.parse(userData));
    fetchAdminData();

    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, [navigate]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/admin/dashboard`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setAdminData(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userRole');
    navigate('/login');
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
      <Menu.Item key="officers" icon={<UserOutlined />}>
        Officer Performance
      </Menu.Item>
      <Menu.Item key="suspicious" icon={<AlertOutlined />}>
        Suspicious Activities
      </Menu.Item>
      <Menu.Item key="analytics" icon={<BarChartOutlined />}>
        Analytics
      </Menu.Item>
    </Menu>
  );

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'red';
      case 'HIGH':
        return 'orange';
      case 'MEDIUM':
        return 'gold';
      case 'LOW':
        return 'blue';
      default:
        return 'default';
    }
  };

  const officerColumns = [
    {
      title: 'Officer Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Challans Issued',
      dataIndex: 'totalChallans',
      key: 'totalChallans',
      render: (value: number) => <strong>{value}</strong>,
    },
    {
      title: 'Collection',
      dataIndex: 'totalCollected',
      key: 'totalCollected',
      render: (value: number) => <span style={{ color: '#10b981', fontWeight: 'bold' }}>₹{value.toLocaleString()}</span>,
    },
    {
      title: 'Collection Rate',
      dataIndex: 'collectionRate',
      key: 'collectionRate',
      render: (value: number) => <span>{value.toFixed(2)}%</span>,
    },
    {
      title: 'Risk Score',
      dataIndex: 'riskScore',
      key: 'riskScore',
      render: (value: number) => (
        <Tag color={value > 50 ? 'red' : value > 25 ? 'orange' : 'green'}>
          {value.toFixed(0)}/100
        </Tag>
      ),
    },
    {
      title: 'Alerts',
      dataIndex: 'suspiciousPatterns',
      key: 'suspiciousPatterns',
      render: (value: number) => (
        <Tag color={value > 0 ? 'red' : 'green'}>{value} alerts</Tag>
      ),
    },
  ];

  const suspiciousColumns = [
    {
      title: 'Officer',
      dataIndex: 'officerName',
      key: 'officerName',
    },
    {
      title: 'Pattern',
      dataIndex: 'patternType',
      key: 'patternType',
      render: (text: string) => <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>{text}</span>,
    },
    {
      title: 'Severity',
      dataIndex: 'severity',
      key: 'severity',
      render: (severity: string) => <Tag color={getSeverityColor(severity)}>{severity}</Tag>,
    },
    {
      title: 'Time',
      dataIndex: 'detectedAt',
      key: 'detectedAt',
      render: (date: string) => new Date(date).toLocaleString(),
    },
  ];

  if (loading || !adminData) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
        <Header style={{ background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)', padding: '0 24px', display: 'flex', alignItems: 'center' }}>
          <h2 style={{ color: 'white', margin: '0', fontSize: '20px', fontWeight: 'bold' }}>
            🚔 STTES Admin Panel
          </h2>
        </Header>
        <Content style={{ padding: '24px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Spin size="large" />
        </Content>
      </Layout>
    );
  }

  return (
    <Layout className="admin-dashboard-layout" style={{ minHeight: '100vh' }}>
      {/* Header */}
      <Header className="admin-header">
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
            🚔 STTES Admin Panel
          </h2>
        </div>
        <div className="header-right">
          <Dropdown menu={{ items: userMenu as any }} trigger={['click']}>
            <Space style={{ cursor: 'pointer', color: 'white' }}>
              <Avatar size={40} icon={<UserOutlined />} />
              <span>{admin?.first_name}</span>
            </Space>
          </Dropdown>
        </div>
      </Header>

      <Layout>
        {/* Sidebar */}
        {!isMobile && (
          <Sider width={250} className="admin-sider" style={{ background: '#f5f5f5' }}>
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

        {/* Content */}
        <Content className="admin-content">
          {activeTab === 'overview' && (
            <div>
              {/* KPI Cards */}
              <Card style={{ marginBottom: '20px', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)' }}>
                <Row gutter={[20, 20]}>
                  <Col xs={24} sm={12} md={6}>
                    <Statistic
                      title="Total Challans"
                      value={adminData.totalChallans}
                      valueStyle={{ color: '#2563eb' }}
                    />
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Statistic
                      title="Total Collection"
                      value={`₹${adminData.totalCollection.toLocaleString()}`}
                      valueStyle={{ color: '#10b981' }}
                    />
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Statistic
                      title="Average Fine"
                      value={`₹${adminData.averageFine.toLocaleString()}`}
                      valueStyle={{ color: '#f59e0b' }}
                    />
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Statistic
                      title="High Risk Officers"
                      value={adminData.highRiskOfficers}
                      valueStyle={{ color: '#ef4444' }}
                    />
                  </Col>
                </Row>
              </Card>

              {/* Charts */}
              <Row gutter={[20, 20]}>
                <Col xs={24} md={12}>
                  <Card title="7-Day Trend" style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)' }}>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={adminData.trendData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="challans" stroke="#2563eb" name="Challans" />
                        <Line type="monotone" dataKey="collection" stroke="#10b981" name="Collection (₹)" />
                      </LineChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>

                <Col xs={24} md={12}>
                  <Card title="Violation Breakdown" style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)' }}>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={adminData.violationBreakdown}
                          dataKey="count"
                          nameKey="type"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label
                        >
                          {adminData.violationBreakdown.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={['#2563eb', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'][index % 5]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>
              </Row>
            </div>
          )}

          {activeTab === 'officers' && (
            <Card title="Officer Performance Tracking" style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)' }}>
              <Table
                columns={officerColumns}
                dataSource={adminData.officerPerformance.map((o) => ({ ...o, key: o.id }))}
                pagination={{ pageSize: 10 }}
                scroll={{ x: 1000 }}
              />
            </Card>
          )}

          {activeTab === 'suspicious' && (
            <Card
              title={
                <Space>
                  <AlertOutlined style={{ color: '#ef4444' }} />
                  <span>Suspicious Activity Detection</span>
                  <Tag color="red">{adminData.alertsToday} alerts today</Tag>
                </Space>
              }
              style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)' }}
            >
              {adminData.suspiciousActivities.length === 0 ? (
                <Empty description="No suspicious activities detected" />
              ) : (
                <Table
                  columns={suspiciousColumns}
                  dataSource={adminData.suspiciousActivities.map((a, i) => ({
                    ...a,
                    key: i,
                  }))}
                  pagination={{ pageSize: 10 }}
                  scroll={{ x: 1000 }}
                />
              )}
            </Card>
          )}

          {activeTab === 'analytics' && (
            <Row gutter={[20, 20]}>
              <Col xs={24}>
                <Card title="Detailed Analytics" style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)' }}>
                  <Tabs
                    items={[
                      {
                        key: 'weekly',
                        label: 'Weekly Summary',
                        children: (
                          <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={adminData.trendData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="date" />
                              <YAxis />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="challans" fill="#2563eb" name="Challans Issued" />
                              <Bar dataKey="collection" fill="#10b981" name="Amount Collected (₹)" />
                            </BarChart>
                          </ResponsiveContainer>
                        ),
                      },
                    ]}
                  />
                </Card>
              </Col>
            </Row>
          )}
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminDashboardEnhanced;
