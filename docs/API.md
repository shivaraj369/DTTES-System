# DTTES API Documentation

## Authentication

All API requests require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

### Login endpoint returns token:
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "officer@police.gov",
    "firstName": "John",
    "lastName": "Doe",
    "role": "POLICE"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## Endpoints Reference

### Authentication Endpoints

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "officer@police.gov",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+91XXXXXXXXXX",
  "role": "POLICE",
  "stationId": "station-uuid"
}

Response (201):
{
  "success": true,
  "user": { ... },
  "token": "..."
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "officer@police.gov",
  "password": "securePassword123"
}

Response (200):
{
  "success": true,
  "user": { ... },
  "token": "..."
}
```

### Vehicle Endpoints

#### Get Vehicle Details
```
GET /api/vehicles/DL-01-AB-1234
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "vehicle": {
    "id": "uuid",
    "registration_number": "DL-01-AB-1234",
    "owner_name": "Raj Kumar",
    "owner_email": "owner@example.com",
    "owner_phone": "+919876543210",
    "vehicle_type": "Car",
    "model": "Honda City",
    "color": "White",
    "status": "ACTIVE"
  },
  "documents": {
    "driving_license": {
      "id": "uuid",
      "license_number": "DL1220200001234",
      "holder_name": "Raj Kumar",
      "issue_date": "2020-01-15",
      "expiry_date": "2025-01-15",
      "status": "VALID",
      "validity": {
        "status": "VALID",
        "days_remaining": 200,
        "is_expired": false
      },
      "alert_color": "GREEN"
    },
    "puc": {
      "id": "uuid",
      "puc_number": "DL02CK1234",
      "issue_date": "2023-01-10",
      "expiry_date": "2024-01-10",
      "validity": {
        "status": "EXPIRED",
        "days_remaining": -45,
        "is_expired": true
      },
      "alert_color": "RED"
    },
    "insurance": {
      "id": "uuid",
      "policy_number": "POLICY123456",
      "provider_name": "National Insurance",
      "issue_date": "2023-01-15",
      "expiry_date": "2024-01-15",
      "validity": {
        "status": "EXPIRING_SOON",
        "days_remaining": 28,
        "is_expired": false
      },
      "alert_color": "YELLOW"
    }
  }
}
```

### Challan Endpoints

#### Create Challan
```
POST /api/challans
Authorization: Bearer <token>
Content-Type: application/json

{
  "registrationNumber": "DL-01-AB-1234",
  "violationType": "expired_puc",
  "gpsLatitude": 28.7041,
  "gpsLongitude": 77.1025,
  "locationAddress": "Rajpath, Delhi",
  "documentImage": "base64-encoded-image",
  "documentType": "puc"
}

Response (201):
{
  "success": true,
  "message": "Challan created successfully",
  "challan": {
    "id": "challan-uuid",
    "challan_number": "CHAL-20240221120000-ABCDE",
    "vehicle_registration": "DL-01-AB-1234",
    "violation_type": "expired_puc",
    "fine_amount": 1000,
    "status": "ISSUED",
    "fraud_score": 15.5,
    "fraud_level": "LOW",
    "pdf_url": "https://api.dttes.gov.in/api/receipts/CHAL-20240221120000-ABCDE"
  }
}
```

#### Get Challan Details
```
GET /api/challans/{challanId}
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "challan": {
    "id": "challan-uuid",
    "challan_number": "CHAL-...",
    "vehicle_id": "uuid",
    "officer_id": "uuid",
    "violation_type": "expired_puc",
    "fine_amount": 1000,
    "status": "ISSUED",
    "gps_latitude": 28.7041,
    "gps_longitude": 77.1025,
    "location_address": "Rajpath, Delhi",
    "issued_at": "2024-02-21T12:00:00Z",
    "payment_deadline": "2024-03-22T12:00:00Z",
    "ai_fraud_score": 15.5,
    "fraud_level": "LOW",
    "created_at": "2024-02-21T12:00:00Z"
  },
  "audit_logs": [
    {
      "action": "CREATE",
      "description": "Challan CHAL-... created for vehicle DL-01-AB-1234",
      "created_at": "2024-02-21T12:00:00Z",
      "user_id": "uuid"
    }
  ]
}
```

#### Get Officer's Challans
```
GET /api/challans/officer/list
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "count": 45,
  "challans": [
    { ... },
    { ... }
  ]
}
```

#### Update Challan Status
```
PATCH /api/challans/{challanId}/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "PAID"
}

Response (200):
{
  "success": true,
  "message": "Challan status updated",
  "challan": { ... }
}
```

### Payment Endpoints

#### Initiate Payment
```
POST /api/payments/initiate
Content-Type: application/json

{
  "challanId": "uuid",
  "paymentMethod": "UPI",
  "upiId": "rajkumar@bank"
}

Response (200):
{
  "success": true,
  "message": "Payment initiated",
  "payment": {
    "transaction_id": "TXN-1708505400000",
    "upi_link": "upi://pay?pa=merchant@upi&pn=DTTES&am=1000&tn=Challan%20Payment"
  }
}
```

#### Confirm Payment
```
POST /api/payments/confirm
Content-Type: application/json

{
  "challanId": "uuid",
  "transactionId": "TXN-1708505400000",
  "paymentMethod": "UPI"
}

Response (200):
{
  "success": true,
  "message": "Payment confirmed",
  "payment": {
    "id": "payment-uuid",
    "challan_id": "uuid",
    "amount": 1000,
    "payment_method": "UPI",
    "transaction_id": "TXN-1708505400000",
    "status": "COMPLETED",
    "payment_timestamp": "2024-02-21T12:05:00Z"
  }
}
```

#### Get Payment Status
```
GET /api/payments/{challanId}/status
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "payment": {
    "id": "payment-uuid",
    "challan_id": "challan-uuid",
    "amount": 1000,
    "status": "COMPLETED",
    "payment_timestamp": "2024-02-21T12:05:00Z"
  }
}
```

### Admin Analytics Endpoints

#### Dashboard Analytics
```
GET /api/admin/analytics/dashboard?startDate=2024-02-01&endDate=2024-02-29
Authorization: Bearer <admin-token>

Response (200):
{
  "success": true,
  "analytics": {
    "total_challans": 5432,
    "total_revenue": 5432000,
    "violations_by_type": [
      {
        "violation_type": "expired_puc",
        "count": 2100
      },
      {
        "violation_type": "expired_insurance",
        "count": 1800
      },
      {
        "violation_type": "expired_license",
        "count": 1532
      }
    ],
    "officers_performance": [
      {
        "id": "uuid",
        "first_name": "John",
        "last_name": "Doe",
        "total_challans": 245,
        "total_fine": 245000,
        "collected": 235000
      }
    ]
  }
}
```

## Error Responses

```json
{
  "error": "Invalid email or password",
  "statusCode": 401
}
```

### Common Error Codes
- `400` - Bad Request (invalid input)
- `401` - Unauthorized (invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate entry)
- `500` - Internal Server Error

## Rate Limiting

- General: 100 requests per 15 minutes per IP
- Login: 5 attempts per 15 minutes per IP
- Challan Creation: 50 per minute per officer

Headers:
- `X-RateLimit-Limit`: Maximum requests
- `X-RateLimit-Remaining`: Remaining requests
- `X-RateLimit-Reset`: Reset timestamp
