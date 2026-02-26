import React, { useState, useEffect } from 'react';
import { Table, Tag, Card, Space, Button, Input, DatePicker } from 'antd';
import { AlertOutlined } from '@ant-design/icons';
import apiClient from '../services/apiClient';
import DashboardLayout from './DashboardLayout';
import './SuspiciousActivities.scss';
import moment from 'moment';

interface SuspiciousOfficer {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
}

interface Pattern {
  pattern_type: string;
  current_value: number;
  threshold: number;
}

const PATTERN_DESCRIPTIONS: { [key: string]: string } = {
  HIGH_CANCELLATION_RATE: 'Unusually high challan cancellations',
  EXCESSIVE_CHALLAN_ISSUANCE: 'Excessive challan issuance in a day',
  UNUSUALLY_HIGH_FINES: 'Unusually high average fines',
  HIGH_FRAUD_DETECTION_RATE: 'High document fraud detection rate',
};

export const SuspiciousActivities: React.FC = () => {
  const [officers, setOfficers] = useState<SuspiciousOfficer[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedOfficerId, setSelectedOfficerId] = useState<string | null>(null);
  const [patterns, setPatterns] = useState<Pattern[]>([]);

  useEffect(() => {
    fetchSuspiciousOfficers();
  }, []);

  const fetchSuspiciousOfficers = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getSuspiciousOfficers();
      setOfficers(response.data.suspicious_officers);
    } catch (error) {
      console.error('Error fetching suspicious officers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBehaviorAnalysis = async (officerId: string) => {
    try {
      const response = await apiClient.getBehaviorAnalytics(officerId);
      setPatterns(response.data.behavior_analysis.current_patterns);
      setSelectedOfficerId(officerId);
    } catch (error) {
      console.error('Error fetching behavior analysis:', error);
    }
  };

  const columns = [
    {
      title: 'Officer Name',
      dataIndex: 'first_name',
      key: 'first_name',
      render: (_: any, record: SuspiciousOfficer) =>
        `${record.first_name} ${record.last_name}`,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Status',
      key: 'status',
      render: () => <Tag color="red">SUSPICIOUS</Tag>,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, record: SuspiciousOfficer) => (
        <Button type="primary" size="small" onClick={() => fetchBehaviorAnalysis(record.id)}>
          View Details
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="suspicious-activities-wrapper">
        <Space direction="vertical" style={{ width: '100%' }} size="large">
        <Card
          title={
            <Space>
              <AlertOutlined />
              <span>Suspicious Officer Detection</span>
            </Space>
          }
        >
          <p>
            The following officers have exhibited suspicious behavior patterns
            including unusual cancellation rates, excessive fine amounts, or high
            fraud detection scores.
          </p>
        </Card>

        <Card title={`Suspicious Officers (${officers.length})`}>
          <Table
            columns={columns}
            dataSource={officers}
            loading={loading}
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        </Card>

        {selectedOfficerId && patterns.length > 0 && (
          <Card title="Behavior Patterns Detected">
            <Space direction="vertical" style={{ width: '100%' }}>
              {patterns.map((pattern, idx) => (
                <div key={idx}>
                  <p>
                    <strong>{PATTERN_DESCRIPTIONS[pattern.pattern_type]}</strong>
                  </p>
                  <p>
                    Current Value: <Tag color="red">{pattern.current_value.toFixed(2)}</Tag> | Threshold:{' '}
                    <Tag color="orange">{pattern.threshold}</Tag>
                  </p>
                </div>
              ))}
            </Space>
          </Card>
        )}
      </Space>
      </div>
    </DashboardLayout>
  );
};

export default SuspiciousActivities;
