import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Table, DatePicker, Button, Space } from 'antd';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import apiClient from '../services/apiClient';
import DashboardLayout from './DashboardLayout';
import moment from 'moment';

interface Analytics {
  total_challans: number;
  total_revenue: number;
  violations_by_type: Array<{ violation_type: string; count: number }>;
  officers_performance: Array<{
    id: string;
    first_name: string;
    last_name: string;
    total_challans: number;
    collected: number;
  }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export const Dashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<[moment.Moment, moment.Moment] | null>(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getAnalyticsDashboard();
      setAnalytics(response.data.analytics);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateRangeChange = async (dates: [moment.Moment, moment.Moment] | null) => {
    if (dates) {
      setDateRange(dates);
      try {
        const response = await apiClient.getAnalyticsDashboard(
          dates[0].format('YYYY-MM-DD'),
          dates[1].format('YYYY-MM-DD')
        );
        setAnalytics(response.data.analytics);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      }
    }
  };

  if (!analytics) {
    return <DashboardLayout>Loading...</DashboardLayout>;
  }

  const violationChartData = analytics.violations_by_type.map((v) => ({
    name: v.violation_type,
    value: v.count,
  }));

  const officersChartData = analytics.officers_performance.map((o) => ({
    name: `${o.first_name} ${o.last_name}`,
    total: o.total_challans,
    collected: o.collected,
  }));

  const officersColumns = [
    { title: 'Officer Name', dataIndex: 'first_name', render: (_: any, record: any) => `${record.first_name} ${record.last_name}` },
    { title: 'Total Challans', dataIndex: 'total_challans', sorter: (a: any, b: any) => a.total_challans - b.total_challans },
    { title: 'Revenue Collected', dataIndex: 'collected', render: (value: number) => `₹${value.toFixed(2)}` },
    { title: 'Collection Rate', dataIndex: 'total_challans', render: (total: number, record: any) => `${total > 0 ? ((record.collected / (record.total_fine || 1)) * 100).toFixed(2) : 0}%` },
  ];

  return (
    <DashboardLayout>
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        <Space>
          <DatePicker.RangePicker
            onChange={(dates) => handleDateRangeChange(dates as [moment.Moment, moment.Moment] | null)}
          />
          <Button onClick={fetchAnalytics} loading={loading}>
            Refresh
          </Button>
        </Space>

        <Row gutter={16}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Challans"
                value={analytics.total_challans}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Revenue"
                value={analytics.total_revenue}
                prefix="₹"
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Average Fine"
                value={
                  analytics.total_challans > 0
                    ? (analytics.total_revenue / analytics.total_challans).toFixed(0)
                    : 0
                }
                prefix="₹"
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Officers Active"
                value={analytics.officers_performance.length}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} lg={12}>
            <Card title="Violations by Type">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={violationChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {violationChartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card title="Officers Performance">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={officersChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="total" fill="#8884d8" />
                  <Bar dataKey="collected" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Col>
        </Row>

        <Card title="Officers Ranking">
          <Table
            columns={officersColumns}
            dataSource={analytics.officers_performance}
            pagination={{ pageSize: 10 }}
            rowKey="id"
          />
        </Card>
      </Space>
    </DashboardLayout>
  );
};

export default Dashboard;
