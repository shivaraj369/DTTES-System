import React, { useEffect, useState } from 'react';
import { Card, Alert, Button, Space, Spin, Row, Col, Statistic } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, WarningOutlined } from '@ant-design/icons';
import apiClient from '../services/apiClient';

interface HealthStatus {
  frontend: boolean;
  api: boolean;
  auth: boolean;
  message: string;
  apiUrl?: string;
}

const Diagnostics: React.FC = () => {
  const [status, setStatus] = useState<HealthStatus>({
    frontend: true,
    api: false,
    auth: false,
    message: 'Checking...',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    setLoading(true);
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://192.168.1.118:5000/api';
      
      // Check frontend
      const frontendOk = true;

      // Check API
      try {
        const response = await fetch(`${apiUrl}/auth/profile`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token') || 'test'}`,
          },
        });
        const apiOk = response.status < 500; // Any response that's not server error

        // Check auth
        let authOk = false;
        try {
          await apiClient.getProfile();
          authOk = true;
        } catch (e) {
          authOk = false;
        }

        setStatus({
          frontend: frontendOk,
          api: apiOk,
          auth: authOk,
          message: frontendOk && apiOk ? 'System is healthy ✅' : 'System has issues',
          apiUrl,
        });
      } catch (apiError: any) {
        setStatus({
          frontend: frontendOk,
          api: false,
          auth: false,
          message: `Cannot connect to API: ${apiError.message}`,
          apiUrl,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '50px', textAlign: 'center' }}>
        <Spin size="large" tip="Running diagnostics..." />
      </div>
    );
  }

  const allOk = status.frontend && status.api && status.auth;

  return (
    <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
      <Card title="System Health Diagnostics" bordered={false}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {allOk ? (
            <Alert
              message="System Status: Healthy"
              description="All components are working properly."
              type="success"
              showIcon
            />
          ) : (
            <Alert
              message="System Status: Issues Detected"
              description={status.message}
              type="error"
              showIcon
            />
          )}

          <Row gutter={16}>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic
                  title="Frontend"
                  value={status.frontend ? 'OK' : 'ERROR'}
                  prefix={
                    status.frontend ? (
                      <CheckCircleOutlined style={{ color: '#52c41a' }} />
                    ) : (
                      <CloseCircleOutlined style={{ color: '#f5222d' }} />
                    )
                  }
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic
                  title="API"
                  value={status.api ? 'OK' : 'ERROR'}
                  prefix={
                    status.api ? (
                      <CheckCircleOutlined style={{ color: '#52c41a' }} />
                    ) : (
                      <CloseCircleOutlined style={{ color: '#f5222d' }} />
                    )
                  }
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic
                  title="Authentication"
                  value={status.auth ? 'OK' : 'ERROR'}
                  prefix={
                    status.auth ? (
                      <CheckCircleOutlined style={{ color: '#52c41a' }} />
                    ) : (
                      <WarningOutlined style={{ color: '#faad14' }} />
                    )
                  }
                />
              </Card>
            </Col>
          </Row>

          <Card title="Configuration">
            <div>
              <p>
                <strong>API URL:</strong> <code>{status.apiUrl}</code>
              </p>
              <p>
                <strong>Environment:</strong> <code>{process.env.REACT_APP_ENV || 'development'}</code>
              </p>
              <p>
                <strong>Token Present:</strong>{' '}
                <code>{localStorage.getItem('token') ? 'Yes' : 'No'}</code>
              </p>
            </div>
          </Card>

          <Card title="Troubleshooting">
            <ul>
              <li>
                <strong>On Mobile:</strong> Make sure you're on the same WiFi network as the
                computer running the backend
              </li>
              <li>
                <strong>API Not Reachable:</strong> Check that the backend server is running on
                port 5000
              </li>
              <li>
                <strong>Connection Timeout:</strong> Try refreshing the page or waiting a moment
              </li>
              <li>
                <strong>DNS Issues:</strong> Try accessing by IP directly:{' '}
                <code>http://192.168.1.118:3000</code>
              </li>
            </ul>
          </Card>

          <Button type="primary" onClick={checkHealth} size="large">
            Re-check Status
          </Button>
        </Space>
      </Card>
    </div>
  );
};

export default Diagnostics;
