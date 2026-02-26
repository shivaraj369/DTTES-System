import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Empty, Spin } from 'antd';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TeamOutlined, FileDoneOutlined, DollarOutlined } from '@ant-design/icons';
import axios from 'axios';
import './DailyMetrics.scss';

interface MetricsData {
  date: string;
  vehiclesChecked: number;
  finesGenerated: number;
  finesCollected: number;
  averageFinePerVehicle: number;
}

const DailyMetrics: React.FC = () => {
  const [metricsData, setMetricsData] = useState<MetricsData[]>([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    totalVehicles: 0,
    totalFines: 0,
    totalCollection: 0,
    averageFine: 0,
  });

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/officers/daily-metrics`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setMetricsData(response.data.metrics);
        setSummary(response.data.summary);
      }
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <Spin />
        </div>
      </Card>
    );
  }

  return (
    <div className="daily-metrics">
      <Card
        title="Performance Summary"
        style={{ marginBottom: '20px', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)' }}
      >
        <Row gutter={[20, 20]}>
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title="Total Vehicles Checked"
              value={summary.totalVehicles}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#2563eb' }}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title="Total Fines Generated"
              value={summary.totalFines}
              prefix={<FileDoneOutlined />}
              valueStyle={{ color: '#ef4444' }}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title="Total Collection"
              value={`₹${summary.totalCollection.toLocaleString()}`}
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#10b981' }}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title="Average Fine per Vehicle"
              value={`₹${summary.averageFine.toLocaleString()}`}
              valueStyle={{ color: '#f59e0b' }}
            />
          </Col>
        </Row>
      </Card>

      {/* Chart */}
      <Card
        title="7-Day Performance Trend"
        style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)' }}
      >
        {metricsData.length === 0 ? (
          <Empty description="No data available" />
        ) : (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={metricsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="vehiclesChecked"
                stroke="#2563eb"
                name="Vehicles Checked"
              />
              <Line
                type="monotone"
                dataKey="finesGenerated"
                stroke="#ef4444"
                name="Fines Generated"
              />
              <Line
                type="monotone"
                dataKey="finesCollected"
                stroke="#10b981"
                name="Fines Collected (₹)"
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Card>
    </div>
  );
};

export default DailyMetrics;


