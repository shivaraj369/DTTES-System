import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Spin, Alert, Space, Table, Tag } from 'antd';
import { BarChartOutlined, DollarOutlined, TeamOutlined, FileTextOutlined } from '@ant-design/icons';
import apiClient from '../services/apiClient';
import DashboardLayout from './DashboardLayout';
import './AnalyticsPage.scss';

interface AnalyticsData {
  success: boolean;
  analytics: {
    total_challans: number;
    total_revenue: number;
    violations_by_type: Array<{ violation_type: string; count: number }>;
    officers_performance: Array<{
      id: string;
      first_name: string;
      last_name: string;
      total_challans: number;
      total_fine: number;
      collected: number;
    }>;
  };
}

const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.getAnalyticsDashboard();
      setData(response.data as AnalyticsData);
    } catch (err: any) {
      console.error('Error fetching analytics:', err);
      setError(err.message || 'Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <Alert
          message="Error Loading Analytics"
          description={error}
          type="error"
          showIcon
          style={{ marginBottom: '20px' }}
        />
      </DashboardLayout>
    );
  }

  if (!data?.analytics) {
    return (
      <DashboardLayout>
        <Alert
          message="No Data Available"
          description="Analytics data is currently not available"
          type="info"
          showIcon
        />
      </DashboardLayout>
    );
  }

  const { total_challans, total_revenue, violations_by_type, officers_performance } = data.analytics;

  const violationColumns = [
    { title: 'Violation Type', dataIndex: 'violation_type', key: 'violation_type' },
    { title: 'Count', dataIndex: 'count', key: 'count', sorter: (a: any, b: any) => a.count - b.count },
  ];

  const performanceColumns = [
    {
      title: 'Officer Name',
      key: 'name',
      render: (_: any, record: any) => `${record.first_name} ${record.last_name}`,
    },
    { title: 'Total Challans', dataIndex: 'total_challans', key: 'total_challans' },
    {
      title: 'Fine Amount',
      dataIndex: 'total_fine',
      key: 'total_fine',
      render: (value: number) => `₹${value.toFixed(2)}`,
    },
    {
      title: 'Collected',
      dataIndex: 'collected',
      key: 'collected',
      render: (value: number) => `₹${value.toFixed(2)}`,
    },
  ];

  return (
    <DashboardLayout>
      <div className="analytics-page-wrapper">
        <Space direction="vertical" style={{ width: '100%' }} size="large">
        <Row gutter={16}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Challans"
                value={total_challans}
                prefix={<FileTextOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Revenue"
                value={total_revenue}
                prefix={<DollarOutlined />}
                suffix="₹"
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Active Officers"
                value={officers_performance?.length || 0}
                prefix={<TeamOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Violation Types"
                value={violations_by_type?.length || 0}
                prefix={<BarChartOutlined />}
              />
            </Card>
          </Col>
        </Row>

        <Card title="Violations by Type">
          <Table
            dataSource={violations_by_type}
            columns={violationColumns}
            rowKey="violation_type"
            pagination={false}
          />
        </Card>

        <Card title="Officer Performance">
          <Table
            dataSource={officers_performance}
            columns={performanceColumns}
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        </Card>
      </Space>
      </div>
    </DashboardLayout>
  );
};

export default AnalyticsPage;
