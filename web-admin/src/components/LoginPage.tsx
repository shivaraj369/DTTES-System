import React, { useState } from 'react';
import { Form, Input, Button, message, Card, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../services/authService';
import './LoginPage.scss';

export const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const onFinish = async (values: { email: string; password: string }) => {
    try {
      setLoading(true);
      await login(values.email, values.password);
      message.success('Login successful!');
      navigate('/dashboard');
    } catch (error) {
      message.error('Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <Card
        className="login-card"
        style={{ width: '100%', maxWidth: '400px' }}
      >
        <div className="login-header">
          <h1>🚦 DTTES</h1>
          <p>Digital Transparent Traffic Enforcement System</p>
          <p className="subtitle">Admin Dashboard</p>
        </div>

        <Form onFinish={onFinish} layout="vertical" autoComplete="off">
          <Form.Item
            name="email"
            label="Email"
            rules={[
              {
                required: true,
                message: 'Please input your email!',
              },
              {
                type: 'email',
                message: 'Please enter a valid email!',
              },
            ]}
          >
            <Input placeholder="admin@example.com" size="large" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[
              {
                required: true,
                message: 'Please input your password!',
              },
            ]}
          >
            <Input.Password placeholder="••••••••" size="large" />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            block
            size="large"
          >
            Login
          </Button>
        </Form>

        <div className="login-footer">
          <p>© 2024 DTTES. All rights reserved.</p>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
