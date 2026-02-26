import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Tag,
  Button,
  Modal,
  Spin,
  Empty,
  Space,
  Statistic,
  Row,
  Col,
  Alert,
} from 'antd';
import { FileTextOutlined, DownloadOutlined, EyeOutlined } from '@ant-design/icons';
import apiClient from '../services/apiClient';
import DashboardLayout from './DashboardLayout';
import './ChallanPage.scss';

interface Challan {
  id: string;
  challan_number: string;
  registration_number: string;
  violation_type: string;
  fine_amount: number;
  status: string;
  created_at: string;
}

const ChallanPage: React.FC = () => {
  const [challans, setChallans] = useState<Challan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    paid: 0,
    pending: 0,
    totalAmount: 0,
  });

  useEffect(() => {
    fetchChallans();
  }, []);

  const fetchChallans = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.getChallanAnalytics();
      const challanData = response.data.challans || [];
      setChallans(challanData);

      // Calculate stats
      const totalAmount = challanData.reduce(
        (sum: number, c: Challan) => sum + (c.fine_amount || 0),
        0
      );
      const paid = challanData.filter((c: Challan) => c.status === 'PAID').length;
      const pending = challanData.filter((c: Challan) => c.status === 'PENDING').length;

      setStats({
        total: challanData.length,
        paid,
        pending,
        totalAmount,
      });
    } catch (err: any) {
      console.error('Error fetching challans:', err);
      setError(err.message || 'Failed to load challans');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'PAID':
        return 'success';
      case 'PENDING':
      case 'ISSUED':
        return 'warning';
      case 'DISPUTED':
        return 'error';
      default:
        return 'default';
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: '10%' },
    {
      title: 'Challan Number',
      dataIndex: 'challan_number',
      key: 'challan_number',
      width: '15%',
    },
    {
      title: 'Vehicle',
      dataIndex: 'registration_number',
      key: 'registration_number',
      width: '15%',
    },
    {
      title: 'Violation',
      dataIndex: 'violation_type',
      key: 'violation_type',
      width: '20%',
    },
    {
      title: 'Fine Amount',
      dataIndex: 'fine_amount',
      key: 'fine_amount',
      render: (value: number) => `₹${value?.toFixed(2) || '0.00'}`,
      width: '15%',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{status?.toUpperCase()}</Tag>
      ),
      width: '12%',
    },
    {
      title: 'Date',
      dataIndex: 'created_at',
      key: 'created_at',
      width: '13%',
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
  ];

  if (loading) {
    return (
      <DashboardLayout>
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="challan-page-wrapper">
        <Space direction="vertical" style={{ width: '100%' }} size="large">
        {error && (
          <Alert
            message="Error Loading Challans"
            description={error}
            type="error"
            showIcon
          />
        )}

        <Row gutter={16}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic title="Total Challans" value={stats.total} />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Paid"
                value={stats.paid}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Pending"
                value={stats.pending}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Amount"
                value={stats.totalAmount}
                prefix="₹"
              />
            </Card>
          </Col>
        </Row>

        <Card title="Challan Records">
          {challans.length === 0 ? (
            <Empty description="No challans found" />
          ) : (
            <Table
              dataSource={challans}
              columns={columns}
              rowKey="id"
              pagination={{ pageSize: 10 }}
              scroll={{ x: 1000 }}
            />
          )}
        </Card>
      </Space>
      </div>
    </DashboardLayout>
  );
};

export default ChallanPage;
