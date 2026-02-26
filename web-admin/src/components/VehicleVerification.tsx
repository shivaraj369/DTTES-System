import React, { useState } from 'react';
import {
  Card,
  Input,
  Button,
  Spin,
  Alert,
  Tag,
  Row,
  Col,
  Empty,
  Modal,
  Form,
  Select,
  InputNumber,
  Space,
  Avatar,
  Typography,
  Skeleton,
} from 'antd';
import {
  SearchOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import axios from 'axios';
import { searchVehicle, getAllViolations, generateChallan, calculateFine } from '../services/vehicleDatabase';
import './VehicleVerification.scss';

interface VehicleDocument {
  type: 'DL' | 'PUC' | 'Insurance';
  status: 'VALID' | 'EXPIRED' | 'EXPIRING_SOON';
  expiryDate: string;
  alertColor: 'GREEN' | 'YELLOW' | 'RED';
  number?: string; // license number / policy number
  issuer?: string; // insurer or issuing authority
  imageUrl?: string; // optional image preview
}

interface VehicleData {
  id: string;
  registration_number: string;
  owner_name: string;
  owner_phone: string;
  vehicle_type: string;
  model: string;
  color: string;
  documents: {
    driving_license: VehicleDocument;
    puc: VehicleDocument;
    insurance: VehicleDocument;
  };
}

interface ChallanFormData {
  violationType: string;
  description: string;
  gpsLat: number;
  gpsLon: number;
  documentImage?: string;
}

interface DetectedViolation {
  type: string;
  label: string;
  fine: number;
  reason: string;
}

const VehicleVerification: React.FC = () => {
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [vehicleData, setVehicleData] = useState<VehicleData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [challanModalVisible, setChallanModalVisible] = useState(false);
  const [challanForm] = Form.useForm();
  const [generatingChallan, setGeneratingChallan] = useState(false);
  const [detectedViolations, setDetectedViolations] = useState<DetectedViolation[]>([]);
  const [gpsData, setGpsData] = useState({ lat: 28.7041, lon: 77.1025 }); // Default Delhi coords

  const violationTypes = getAllViolations().map(v => ({
    label: v.name,
    value: v.code,
    fine: v.baseFine,
  }));

  const handleSearch = async () => {
    if (!registrationNumber.trim()) {
      setError('Please enter a vehicle registration number');
      return;
    }

    setLoading(true);
    setError(null);
    setVehicleData(null);
    setDetectedViolations([]);

    try {
      // Search from local vehicle database
      const foundVehicle = searchVehicle(registrationNumber.toUpperCase());

      if (foundVehicle) {
        // Convert database format to VehicleData format
        const vehicleDataFormatted: VehicleData = {
          id: foundVehicle.id,
          registration_number: foundVehicle.registration,
          owner_name: foundVehicle.owner,
          owner_phone: foundVehicle.phone,
          vehicle_type: 'Car',
          model: foundVehicle.model,
          color: foundVehicle.color,
          documents: {
            driving_license: {
              type: 'DL',
              status: foundVehicle.documentStatus === 'VALID' ? 'VALID' : 'EXPIRED',
              expiryDate: '2025-12-31',
              alertColor: foundVehicle.documentStatus === 'VALID' ? 'GREEN' : 'RED',
              number: 'DL-7834 8974 4825',
              issuer: 'RTO Delhi'
            },
            puc: {
              type: 'PUC',
              status: 'VALID',
              expiryDate: '2026-06-30',
              alertColor: 'GREEN',
              number: 'PUC123456',
              issuer: 'Pollution Control Board'
            },
            insurance: {
              type: 'Insurance',
              status: foundVehicle.documentStatus === 'VALID' ? 'VALID' : 'EXPIRED',
              expiryDate: '2025-08-15',
              alertColor: foundVehicle.documentStatus === 'VALID' ? 'GREEN' : 'RED',
              number: 'POL-2024-987654',
              issuer: 'ICICI Lombard'
            }
          }
        };

        setVehicleData(vehicleDataFormatted);
        setError(null);
        
        // Auto-detect violations and their fines
        detectViolationsWithFines(vehicleDataFormatted, foundVehicle.documentStatus);
      } else {
        setError('Vehicle not found in database. Please verify the registration number. Try: DL01AB1234, MH02CD5678, KA03EF9012, TN04GH3456, UP05IJ7890');
      }
    } catch (err: any) {
      setError('Error searching vehicle: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const detectViolationsWithFines = (vehicle: VehicleData, documentStatus: string) => {
    const violations: DetectedViolation[] = [];
    
    // Auto-detect expired documents violation
    if (documentStatus === 'EXPIRED') {
      violations.push({
        type: 'EXPIRED_DOC',
        label: 'Expired Documents',
        fine: 1500,
        reason: 'DL/Insurance expired - requires renewal'
      });
    } else if (documentStatus === 'MISSING') {
      violations.push({
        type: 'MISSING_DOC',
        label: 'Missing Documents',
        fine: 2000,
        reason: 'Critical documents missing - vehicle unfit to drive'
      });
    }

    setDetectedViolations(violations);
  };

  const handleGenerateChallan = async (values: any) => {
    setGeneratingChallan(true);
    try {
      const token = localStorage.getItem('token');

      const challanData = {
        registrationNumber: vehicleData?.registration_number,
        violationType: values.violationType,
        gpsLatitude: values.gpsLat || gpsData.lat,
        gpsLongitude: values.gpsLon || gpsData.lon,
        locationAddress: values.locationAddress || 'Traffic enforcement point',
        documentImage: values.documentImage,
      };

      const API_BASE = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
      const response = await axios.post(
        `${API_BASE}/challans/create`,
        challanData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        Modal.success({
          title: '✅ Challan Generated Successfully',
          content: `Challan #${response.data.challan.challan_number} for ₹${response.data.challan.fine_amount}`,
          okText: 'Generate Another',
          onOk() {
            setChallanModalVisible(false);
            challanForm.resetFields();
            setVehicleData(null);
            setRegistrationNumber('');
            setDetectedViolations([]);
          },
        });
      }
    } catch (err: any) {
      Modal.error({
        title: 'Error',
        content: err.response?.data?.error || 'Failed to generate challan',
      });
    } finally {
      setGeneratingChallan(false);
    }
  };

  const quickGenerateChallan = async (violation: DetectedViolation) => {
    setGeneratingChallan(true);
    try {
      const token = localStorage.getItem('token');

      const challanData = {
        registrationNumber: vehicleData?.registration_number,
        violationType: violation.type,
        gpsLatitude: gpsData.lat,
        gpsLongitude: gpsData.lon,
        locationAddress: 'Traffic enforcement point',
      };

      const API_BASE = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
      const response = await axios.post(
        `${API_BASE}/challans/create`,
        challanData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        Modal.success({
          title: '✅ Challan Generated',
          content: `Challan #${response.data.challan.challan_number} for ₹${response.data.challan.fine_amount}`,
          okText: 'New Vehicle',
          onOk() {
            setVehicleData(null);
            setRegistrationNumber('');
            setDetectedViolations([]);
          },
        });
      }
    } catch (err: any) {
      Modal.error({
        title: 'Error',
        content: err.response?.data?.error || 'Failed to generate challan',
      });
    } finally {
      setGeneratingChallan(false);
    }
  };

  const getStatusIcon = (status: string) => {
    if (status === 'VALID' || status === 'GREEN') {
      return <CheckCircleOutlined style={{ color: '#10b981', marginRight: '8px' }} />;
    }
    return <ExclamationCircleOutlined style={{ color: '#ef4444', marginRight: '8px' }} />;
  };

  const getStatusColor = (alertColor: string) => {
    switch (alertColor) {
      case 'GREEN':
        return 'success';
      case 'YELLOW':
        return 'warning';
      case 'RED':
        return 'error';
      default:
        return 'default';
    }
  };

  const daysUntil = (dateStr?: string) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    const diff = Math.ceil((d.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="vehicle-verification">
      <Card title="Vehicle Verification & Challan Generation" className="search-card">
        <Row gutter={[12, 12]} style={{ marginBottom: '20px' }}>
          <Col xs={24} sm={18}>
            <Input
              size="large"
              placeholder="Enter vehicle registration number (e.g., DL01AB1234)"
              value={registrationNumber}
              onChange={(e) => setRegistrationNumber(e.target.value.toUpperCase())}
              onPressEnter={handleSearch}
              prefix={<FileTextOutlined />}
            />
          </Col>
          <Col xs={24} sm={6}>
            <Button
              type="primary"
              size="large"
              block
              loading={loading}
              onClick={handleSearch}
              icon={<SearchOutlined />}
            >
              Search
            </Button>
          </Col>
        </Row>

        {error && <Alert message={error} type="error" showIcon closable style={{ marginBottom: '16px' }} />}
      </Card>

      {loading && (
        <Card style={{ textAlign: 'center', marginTop: '20px' }}>
          <Skeleton active />
          <Spin size="large" style={{ marginTop: 12 }} />
        </Card>
      )}

      {vehicleData && !loading && (
        <div className="vehicle-details" style={{ marginTop: '20px' }}>
          {/* Vehicle Info Card */}
          <Card className="vehicle-info-card" style={{ marginBottom: '20px' }}>
            <Row align="middle" gutter={[20, 20]}>
              <Col xs={24} sm={4} style={{ textAlign: 'center' }}>
                <Avatar size={72} style={{ background: '#eef2ff', color: '#374151' }}>
                  {vehicleData.registration_number[0]}
                </Avatar>
              </Col>
              <Col xs={24} sm={14}>
                <Typography.Title level={4} style={{ margin: 0 }}>{vehicleData.registration_number}</Typography.Title>
                <div style={{ color: '#6b7280', marginTop: 4 }}>{vehicleData.owner_name} • {vehicleData.owner_phone}</div>
                <div style={{ marginTop: 8, color: '#374151' }}>{vehicleData.vehicle_type} • {vehicleData.model} • {vehicleData.color}</div>
              </Col>
              <Col xs={24} sm={6} style={{ textAlign: 'right' }}>
                <Button type="default" onClick={() => { setRegistrationNumber(''); setVehicleData(null); }}>
                  Clear
                </Button>
              </Col>
            </Row>
          </Card>

          {/* Documents Status Card */}
          <Card title="Document Verification" className="documents-card" style={{ marginBottom: '20px' }}>
            <Row gutter={[16, 16]}>
              {['driving_license', 'puc', 'insurance'].map((key) => {
                // @ts-ignore
                const doc: VehicleDocument = vehicleData.documents[key];
                const days = daysUntil(doc?.expiryDate);
                const statusLabel = doc?.alertColor === 'GREEN' ? 'Valid' : (doc?.alertColor === 'YELLOW' ? 'Expiring soon' : 'Expired');
                return (
                  <Col xs={24} sm={8} key={key}>
                    <div className="document-item">
                      <div className="doc-header">
                        {getStatusIcon(doc?.alertColor || '')}
                        <span style={{ textTransform: 'capitalize' }}>{key.replace('_', ' ')}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div>
                          <Tag color={getStatusColor(doc?.alertColor || '')}>{statusLabel}</Tag>
                          <div style={{ fontSize: 12, color: '#6b7280', marginTop: 6 }}>
                            Expires: {doc?.expiryDate || 'N/A'} {days !== null && days !== undefined ? ` • ${days} day(s)` : ''}
                          </div>
                          {doc?.number && <div style={{ fontSize: 12, color: '#374151', marginTop: 6 }}>No: {doc.number}</div>}
                          {doc?.issuer && <div style={{ fontSize: 12, color: '#374151' }}>Issuer: {doc.issuer}</div>}
                        </div>
                        <div style={{ marginLeft: 12 }}>
                          {doc?.imageUrl ? (
                            <img src={doc.imageUrl} alt={key} style={{ width: 84, height: 54, objectFit: 'cover', borderRadius: 6, border: '1px solid #e5e7eb' }} />
                          ) : (
                            <div style={{ width: 84, height: 54, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f6', borderRadius: 6, color: '#9ca3af' }}>No image</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Col>
                );
              })}
            </Row>
          </Card>

          {/* Generate Challan Button */}
          {detectedViolations.length > 0 ? (
            <div style={{ marginTop: '20px' }}>
              <Typography.Title level={5} style={{ marginBottom: '12px' }}>
                🎯 Auto-Detected Violations (Quick Generate):
              </Typography.Title>
              <Space direction="vertical" style={{ width: '100%' }} size="small">
                {detectedViolations.map((violation) => (
                  <Button
                    key={violation.type}
                    type="primary"
                    danger
                    size="large"
                    block
                    loading={generatingChallan}
                    onClick={() => quickGenerateChallan(violation)}
                    style={{ height: '44px', fontSize: '14px', fontWeight: 'bold', textAlign: 'left' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{violation.label}</span>
                      <span style={{ fontSize: '16px', fontWeight: 'bold' }}>₹{violation.fine}</span>
                    </div>
                  </Button>
                ))}
              </Space>
              <Button
                type="default"
                size="large"
                block
                onClick={() => setChallanModalVisible(true)}
                style={{ marginTop: '12px', height: '40px' }}
              >
                Other Violations
              </Button>
            </div>
          ) : (
            <Button
              type="primary"
              danger
              size="large"
              block
              onClick={() => setChallanModalVisible(true)}
              style={{ height: '40px', fontSize: '16px', fontWeight: 'bold' }}
            >
              Generate Challan (Other Violations)
            </Button>
          )}
        </div>
      )}

      {!vehicleData && !loading && registrationNumber && (
        <Card style={{ textAlign: 'center', marginTop: '20px' }}>
          <Empty description="No vehicle found" />
        </Card>
      )}

      {!vehicleData && !loading && !registrationNumber && (
        <Card style={{ textAlign: 'center', marginTop: '20px' }}>
          <Empty description="Enter a registration number and search" />
        </Card>
      )}

      {/* Challan Generation Modal */}
      <Modal
        title="Generate Challan"
        open={challanModalVisible}
        onCancel={() => setChallanModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={challanForm}
          layout="vertical"
          onFinish={handleGenerateChallan}
        >
          <Form.Item
            name="violationType"
            label="Violation Type"
            rules={[{ required: true, message: 'Please select a violation type' }]}
          >
            <Select
              placeholder="Select violation type"
              options={violationTypes.map((v) => ({
                label: `${v.label} (₹${v.fine})`,
                value: v.value,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="gpsLat"
            label="GPS Latitude"
            rules={[{ type: 'number' }]}
          >
            <InputNumber step={0.0001} placeholder="e.g., 28.7041" />
          </Form.Item>

          <Form.Item
            name="gpsLon"
            label="GPS Longitude"
            rules={[{ type: 'number' }]}
          >
            <InputNumber step={0.0001} placeholder="e.g., 77.1025" />
          </Form.Item>

          <Form.Item
            name="locationAddress"
            label="Location Address"
          >
            <Input.TextArea rows={3} placeholder="Enter the exact location address" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description of Violation"
          >
            <Input.TextArea
              rows={3}
              placeholder="Describe the violation in detail"
            />
          </Form.Item>

          <Space style={{ width: '100%', justifyContent: 'flex-end', marginTop: '20px' }}>
            <Button onClick={() => setChallanModalVisible(false)}>Cancel</Button>
            <Button
              type="primary"
              danger
              htmlType="submit"
              loading={generatingChallan}
            >
              Generate & Save Challan
            </Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
};

export default VehicleVerification;
