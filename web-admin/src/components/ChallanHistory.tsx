import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Spin, Empty, Space, Statistic, Row, Col } from 'antd';
import { FileTextOutlined, DownloadOutlined, EyeOutlined } from '@ant-design/icons';
import axios from 'axios';
import './ChallanHistory.scss';

interface Challan {
  id: string;
  challan_number: string;
  registration_number: string;
  owner_name: string;
  violation_type: string;
  fine_amount: number;
  status: string;
  issued_at: string;
  paid_at?: string;
}

const ChallanHistory: React.FC = () => {
  const [challans, setChallans] = useState<Challan[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedChallan, setSelectedChallan] = useState<Challan | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [stats, setStats] = useState({
    totalChallans: 0,
    paidChallans: 0,
    pendingChallans: 0,
    totalAmount: 0,
  });

  useEffect(() => {
    fetchChallans();
  }, []);

  const fetchChallans = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/challans/my-challans`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setChallans(response.data.challans);

        // Calculate stats
        const totalAmount = response.data.challans.reduce(
          (sum: number, c: Challan) => sum + c.fine_amount,
          0
        );
        const paidChallans = response.data.challans.filter((c: Challan) => c.status === 'PAID').length;
        const pendingChallans = response.data.challans.filter(
          (c: Challan) => c.status === 'ISSUED' || c.status === 'PENDING'
        ).length;

        setStats({
          totalChallans: response.data.challans.length,
          paidChallans,
          pendingChallans,
          totalAmount,
        });
      }
    } catch (error) {
      console.error('Failed to fetch challans:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ISSUED':
      case 'PENDING':
        return 'warning';
      case 'PAID':
        return 'success';
      case 'DISPUTED':
        return 'error';
      case 'CANCELLED':
        return 'default';
      default:
        return 'default';
    }
  };

  const columns = [
    {
      title: 'Challan #',
      dataIndex: 'challan_number',
      key: 'challan_number',
      render: (text: string) => <span style={{ fontWeight: 'bold', color: '#2563eb' }}>{text}</span>,
    },
    {
      title: 'Vehicle Reg.',
      dataIndex: 'registration_number',
      key: 'registration_number',
    },
    {
      title: 'Owner',
      dataIndex: 'owner_name',
      key: 'owner_name',
    },
    {
      title: 'Violation',
      dataIndex: 'violation_type',
      key: 'violation_type',
    },
    {
      title: 'Fine Amount',
      dataIndex: 'fine_amount',
      key: 'fine_amount',
      render: (amount: number) => <span style={{ fontWeight: 'bold', color: '#ef4444' }}>₹{amount.toLocaleString()}</span>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => <Tag color={getStatusColor(status)}>{status}</Tag>,
    },
    {
      title: 'Issued Date',
      dataIndex: 'issued_at',
      key: 'issued_at',
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Challan) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedChallan(record);
              setModalVisible(true);
            }}
          >
            View
          </Button>
          <Button size="small" icon={<DownloadOutlined />}>
            PDF
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="challan-history">
      {/* Stats Cards */}
      <Card style={{ marginBottom: '20px', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)' }}>
        <Row gutter={[20, 20]}>
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title="Total Challans"
              value={stats.totalChallans}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#2563eb' }}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title="Paid Challans"
              value={stats.paidChallans}
              valueStyle={{ color: '#10b981' }}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title="Pending Challans"
              value={stats.pendingChallans}
              valueStyle={{ color: '#f59e0b' }}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title="Total Amount"
              value={`₹${stats.totalAmount.toLocaleString()}`}
              valueStyle={{ color: '#ef4444' }}
            />
          </Col>
        </Row>
      </Card>

      {/* Challans Table */}
      <Card
        title="Challan History"
        extra={<Button onClick={fetchChallans}>Refresh</Button>}
        style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)' }}
      >
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Spin />
          </div>
        ) : challans.length === 0 ? (
          <Empty description="No challans generated yet" />
        ) : (
          <Table
            columns={columns}
            dataSource={challans.map((c) => ({ ...c, key: c.id }))}
            pagination={{ pageSize: 10 }}
            scroll={{ x: 1000 }}
          />
        )}
      </Card>

      {/* Challan Details Modal */}
      <Modal
        title={`Challan Details - ${selectedChallan?.challan_number}`}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={600}
      >
        {selectedChallan && (
          <div className="challan-details">
            <div className="detail-section">
              <h4>Vehicle Information</h4>
              <div className="detail-item">
                <span>Registration Number:</span>
                <strong>{selectedChallan.registration_number}</strong>
              </div>
              <div className="detail-item">
                <span>Owner Name:</span>
                <strong>{selectedChallan.owner_name}</strong>
              </div>
            </div>

            <div className="detail-section">
              <h4>Violation Details</h4>
              <div className="detail-item">
                <span>Violation Type:</span>
                <strong>{selectedChallan.violation_type}</strong>
              </div>
              <div className="detail-item">
                <span>Fine Amount:</span>
                <strong style={{ color: '#ef4444' }}>₹{selectedChallan.fine_amount.toLocaleString()}</strong>
              </div>
              <div className="detail-item">
                <span>Status:</span>
                <Tag color={getStatusColor(selectedChallan.status)}>{selectedChallan.status}</Tag>
              </div>
            </div>

            <div className="detail-section">
              <h4>Dates</h4>
              <div className="detail-item">
                <span>Issued:</span>
                <strong>{new Date(selectedChallan.issued_at).toLocaleString()}</strong>
              </div>
              {selectedChallan.paid_at && (
                <div className="detail-item">
                  <span>Paid:</span>
                  <strong>{new Date(selectedChallan.paid_at).toLocaleString()}</strong>
                </div>
              )}
            </div>

            <Space style={{ width: '100%', justifyContent: 'flex-end', marginTop: '20px' }}>
              <Button onClick={() => setModalVisible(false)}>Close</Button>
              <Button type="primary" icon={<DownloadOutlined />}>
                Download PDF
              </Button>
            </Space>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ChallanHistory;
