import React, { useState } from 'react';
import { Form, Input, Button, Card, Alert, Spin, ConfigProvider } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../services/authService';
import './OfficerLoginPage.scss';

const OfficerLoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form] = Form.useForm();

  const handleLogin = async (values: { officerId: string; password: string }) => {
    setLoading(true);
    setError(null);

    try {
      // Convert officer ID to email format for backend compatibility
      const email = `officer${values.officerId}@police.gov`;
      
      console.log('🔐 Officer Login Attempt:', { officerId: values.officerId, email });
      
      // Use the auth context's login function which properly updates user state
      await login(email, values.password);
      
      console.log('✅ Login successful - navigating to dashboard');
      
      // Navigate to dashboard
      navigate('/officer/dashboard');
    } catch (err: any) {
      console.error('❌ Login Error:', err);
      const errorMsg = err.response?.data?.error || err.message || 'Login failed. Please try again.';
      setError(errorMsg);
      setLoading(false);
    }
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#2563eb',
          borderRadius: 8,
        },
      }}
    >
      <div className="officer-login-container">
        <div className="login-background">
          <div className="login-overlay"></div>
        </div>

        <Card className="login-card" style={{ maxWidth: '400px' }}>
          <div className="login-header">
            <h1 style={{ marginBottom: '8px', fontSize: '28px', fontWeight: 'bold', color: '#1f2937' }}>
              🚦 STTES Officer Portal
            </h1>
            <p style={{ color: '#6b7280', marginBottom: '24px' }}>
              Smart Transparent Traffic Enforcement System
            </p>
          </div>

          {error && (
            <Alert
              message="Login Error"
              description={error}
              type="error"
              showIcon
              closable
              onClose={() => setError(null)}
              style={{ marginBottom: '16px' }}
            />
          )}

          <Form
            form={form}
            onFinish={handleLogin}
            layout="vertical"
            size="large"
          >
            <Form.Item
              name="officerId"
              label="Officer ID / Badge Number"
              rules={[
                { required: true, message: 'Please enter your Officer ID' },
                { len: 5, message: 'Officer ID must be 5 characters (e.g., OP001)' },
              ]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="e.g., OP001, OS005, OV003"
                disabled={loading}
                maxLength={5}
              />
            </Form.Item>

            <Form.Item
              name="password"
              label="Password"
              rules={[
                { required: true, message: 'Please enter your password' },
                { min: 6, message: 'Password must be at least 6 characters' },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Enter your secure password"
                disabled={loading}
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                size="large"
                loading={loading}
                style={{
                  background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                  height: '40px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                }}
              >
                {loading ? 'Logging in...' : 'Login to Dashboard'}
              </Button>
            </Form.Item>
          </Form>

          <div className="login-footer" style={{ marginTop: '20px', textAlign: 'center' }}>
            <p style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '8px' }}>
              🔒 All transactions are encrypted and logged for complete transparency
            </p>
            <p style={{ fontSize: '11px', color: '#d1d5db' }}>
              Sample Officer IDs: OP001, OS005, OV003, OK003, OS004
            </p>
          </div>
        </Card>
      </div>
    </ConfigProvider>
  );
};

export default OfficerLoginPage;
