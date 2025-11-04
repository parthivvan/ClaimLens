# ClaimLens Backend - Complete Architecture Documentation

## 🏗️ System Overview

**ClaimLens** is an AI-powered insurance claim automation system built with Flask, MongoDB, and Google Gemini AI. It automates claim processing, fraud detection, and document verification.

---

## 📁 Project Structure

```
ClaimLens-main/
├── app.py                          # Main Flask application entry point
├── config.py                       # Configuration settings
├── requirements.txt                # Python dependencies
├── .env                           # Environment variables (not in repo)
│
├── models/                        # Data models & database layer
│   ├── database.py               # MongoDB connection & operations
│   ├── user.py                   # User model & authentication
│   └── claim.py                  # Claim model & business logic
│
├── routes/                        # API route handlers (Blueprints)
│   ├── auth.py                   # Authentication endpoints
│   ├── claims.py                 # Claim management endpoints
│   └── admin.py                  # Admin dashboard endpoints
│
├── services/                      # Business logic services
│   ├── ai_service.py             # Google Gemini AI integration
│   ├── fraud_detector.py         # Fraud risk analysis
│   └── document_processor.py     # File upload & processing
│
├── utils/                         # Helper utilities
│   ├── validators.py             # Input validation functions
│   └── helpers.py                # Common utility functions
│
└── uploads/                       # Uploaded document storage
```

---

## 🔐 Authentication System

### JWT Token-Based Authentication

**Location**: `routes/auth.py`

#### Decorator: `@token_required`
Protects routes by validating JWT tokens from `Authorization` header.

**Validation Flow**:
1. Extract token from `Authorization: Bearer <token>` header
2. Decode JWT using `JWT_SECRET` from environment
3. Validate token structure (email, user_id, role)
4. Fetch user from database and verify active status
5. Check if user_id matches and role hasn't changed
6. Pass `current_user` object to protected route

**Error Codes**:
- `401`: Missing/invalid/expired token
- `403`: Account disabled
- `500`: Server configuration error

---

## 📍 API Endpoints

### 🔓 Public Endpoints (No Auth Required)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | API root - service info |
| `/health` | GET | Health check - DB & AI status |
| `/api/auth/register` | POST | Register new user |
| `/api/auth/login` | POST | Login & get JWT token |

---

### 🔒 Authentication Routes (`/api/auth`)

#### 1. **POST `/api/auth/register`**
Register a new user account.

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "John Doe",
  "role": "customer"  // optional, default: "customer"
}
```

**Response** (201):
```json
{
  "message": "User registered successfully",
  "user_id": "507f1f77bcf86cd799439011"
}
```

**Validations**:
- Email must be unique
- All required fields must be present
- Password is hashed with bcrypt before storage

---

#### 2. **POST `/api/auth/login`**
Authenticate user and receive JWT token.

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response** (200):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "customer",
    "is_active": true,
    "created_at": "2025-11-04T00:00:00Z"
  }
}
```

**Token Contents**:
```json
{
  "email": "user@example.com",
  "user_id": "507f1f77bcf86cd799439011",
  "role": "customer",
  "exp": 1730761200  // 7 days from issue
}
```

---

#### 3. **GET `/api/auth/verify`** 🔒
Verify if current JWT token is valid.

**Headers**: `Authorization: Bearer <token>`

**Response** (200):
```json
{
  "valid": true,
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "customer"
  }
}
```

---

### 📋 Claims Routes (`/api/claims`)

#### 1. **POST `/api/claims/create`** 🔒
Create a new insurance claim with document upload.

**Authentication**: Required (customer or admin)

**Request** (multipart/form-data):
```
policy_number: "POL123456789"
claim_type: "Health" | "Motor" | "Property"
description: "Detailed claim description (min 10 chars)"
documents[]: file1.jpg, file2.pdf (max 5 files, 10MB each)
```

**Validations**:
- Policy number: min 5 characters
- Claim type: must be "Health", "Motor", or "Property"
- Description: 10-2000 characters
- Documents: 1-5 files, max 10MB each
- File types: png, jpg, jpeg, pdf, tiff

**Processing Flow**:
1. Validate input fields
2. Upload & save documents
3. **AI Analysis**:
   - Extract structured data from first document (Gemini AI)
   - Validate narrative consistency
   - Detect document tampering
4. **Fraud Detection**:
   - Calculate fraud risk score (0-100)
   - Analyze user history
   - Check timing patterns
   - Generate risk factors
5. **Auto-Decision**:
   - Score ≥80: Set status to `under_review`
   - Score <30 & amount <₹50k: Auto-approve
   - Otherwise: Manual review required

**Response** (201):
```json
{
  "message": "Claim created successfully",
  "claim": {
    "claim_id": "CLM123456",
    "user_id": "507f1f77bcf86cd799439011",
    "policy_number": "POL123456789",
    "claim_type": "Health",
    "description": "Hospital bill for treatment",
    "amount": 25000,
    "status": "pending",
    "documents": ["uploads/CLM123456_20251104_doc1.jpg"],
    "ai_analysis": {
      "fraud_score": 35,
      "risk_level": "LOW",
      "risk_factors": [],
      "extracted_data": {
        "document_type": "hospital_bill",
        "claim_amount": 25000,
        "provider_name": "City Hospital",
        "confidence_score": 85
      },
      "narrative_validation": {
        "consistency_score": 90,
        "verification_status": "consistent"
      },
      "tampering_check": {
        "tampering_detected": false,
        "authenticity_score": 95
      },
      "recommendation": "APPROVE - Low risk, fast-track approval",
      "requires_manual_review": false
    },
    "created_at": "2025-11-04T00:00:00Z"
  }
}
```

**Error Responses**:
- `400`: Validation errors
- `500`: Processing failure (AI/DB errors)

---

### 👨‍💼 Admin Routes (`/api/admin`)

**All admin routes require**:
1. Valid JWT token (`@token_required`)
2. Admin role (`@admin_required`)

---

#### 1. **GET `/api/admin/claims`** 🔒👑
Get all claims in the system.

**Response** (200):
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "claim_id": "CLM123456",
    "user_id": "507f191e810c19729de860ea",
    "policy_number": "POL123456789",
    "claim_type": "Health",
    "status": "pending",
    "amount": 25000,
    "created_at": "2025-11-04T00:00:00Z",
    "ai_analysis": { ... }
  },
  ...
]
```

---

#### 2. **GET `/api/admin/claims/<claim_id>`** 🔒👑
Get detailed information for a specific claim.

**Response** (200): Full claim object with all fields

**Error**: 
- `404`: Claim not found

---

#### 3. **PUT `/api/admin/claims/<claim_id>/status`** 🔒👑
Update claim status (approve/reject/review).

**Request Body**:
```json
{
  "status": "approved" | "rejected" | "under_review" | "pending"
}
```

**Response** (200):
```json
{
  "message": "Claim status updated to approved"
}
```

**Side Effects**:
- If status = "approved": Sets `approved_at` timestamp
- Updates `updated_at` timestamp

---

#### 4. **GET `/api/admin/analytics`** 🔒👑
Get comprehensive dashboard analytics.

**Response** (200):
```json
{
  "claims_over_time": [
    {
      "_id": "2025-11-01",
      "count": 15,
      "total_amount": 450000
    },
    ...
  ],
  "fraud_distribution": {
    "low": 120,
    "medium": 45,
    "high": 12
  },
  "average_processing_time_hours": 18.5,
  "total_claims_amount": 12500000,
  "claims_processed": 177
}
```

**Analytics Includes**:
- Claims trend (last 30 days)
- Fraud risk distribution
- Average processing time
- Total claims value

---

#### 5. **GET `/api/admin/users`** 🔒👑
Get all registered users (passwords excluded).

**Response** (200):
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "customer",
    "phone": "+91 9876543210",
    "is_active": true,
    "created_at": "2025-11-01T00:00:00Z"
  },
  ...
]
```

---

## 🧠 AI Services

### 1. **AIService** (`services/ai_service.py`)

Integrates Google Gemini 1.5 Flash for document analysis.

#### Key Methods:

##### `extract_document_data(image_path)`
Extracts structured data from insurance documents.

**Features**:
- Retry logic with exponential backoff (3 attempts)
- 30-second timeout per request
- Fallback data on failure

**Extracted Fields**:
```python
{
  "document_type": "hospital_bill/invoice/medical_report",
  "policy_number": "string or null",
  "claim_amount": float,
  "date_of_service": "YYYY-MM-DD",
  "provider_name": "string",
  "patient_name": "string or null",
  "diagnosis": "string or null",
  "items": ["list of services"],
  "total_amount": float,
  "currency": "INR/USD",
  "red_flags": ["suspicious patterns"],
  "missing_information": ["critical missing fields"],
  "document_quality": "clear/blurry/damaged",
  "confidence_score": 0-100
}
```

##### `validate_claim_narrative(description, extracted_data)`
Checks consistency between claim description and document data.

**Returns**:
```python
{
  "consistency_score": 0-100,
  "inconsistencies": ["list of mismatches"],
  "verification_status": "consistent/inconsistent/needs_review",
  "concerns": ["list of concerns"]
}
```

##### `detect_document_tampering(image_path)`
Analyzes document for forgery/alteration signs.

**Returns**:
```python
{
  "tampering_detected": boolean,
  "confidence": 0-100,
  "suspicious_areas": ["descriptions"],
  "authenticity_score": 0-100
}
```

---

### 2. **FraudDetector** (`services/fraud_detector.py`)

Calculates fraud risk scores using multi-factor analysis.

#### Fraud Score Calculation (0-100):

**Factors Analyzed**:

1. **Amount Risk** (max 35 points):
   - High amount (>₹5L): +35
   - Medium amount (>₹2L): +20
   - Round numbers: +10

2. **User History** (max 45 points):
   - 3+ recent claims: +25
   - 2 recent claims: +15
   - Previous rejections: +20 per rejection

3. **Document Risk** (variable):
   - Red flags from AI: +10 per flag
   - Poor quality: +15
   - Low AI confidence (<50): +20
   - Missing info: +5 per field

4. **Timing Patterns** (max 15 points):
   - Weekend filing: +5
   - Late night (10PM-5AM): +10

**Risk Levels**:
- **LOW**: Score 0-39 → Fast-track approval
- **MEDIUM**: Score 40-69 → Standard verification
- **HIGH**: Score 70-100 → Manual investigation

**Recommendations**:
- Score ≥80: "REJECT - High fraud risk"
- Score ≥60: "MANUAL_REVIEW - Detailed verification"
- Score ≥40: "VERIFY - Standard checks"
- Score <40: "APPROVE - Low risk"

---

### 3. **DocumentProcessor** (`services/document_processor.py`)

Handles file uploads and processing.

#### Features:
- **Allowed formats**: png, jpg, jpeg, pdf, tiff
- **Max file size**: 10MB per file
- **Image optimization**: Auto-resize to 2048px max dimension
- **Secure filenames**: Uses `werkzeug.secure_filename`
- **Unique naming**: `{claim_id}_{timestamp}_{original_name}`

#### Methods:
- `save_document(file, claim_id)`: Upload & save
- `delete_document(file_path)`: Remove file
- `get_document_info(file_path)`: Get metadata

---

## 💾 Database Models

### User Model (`models/user.py`)

```python
{
  "_id": ObjectId,
  "email": "string (unique)",
  "password": "bcrypt_hash",
  "name": "string",
  "role": "customer | admin",
  "phone": "string",
  "created_at": datetime,
  "is_active": boolean
}
```

**Indexes**: `email` (unique)

---

### Claim Model (`models/claim.py`)

```python
{
  "_id": ObjectId,
  "claim_id": "CLM123456 (unique)",
  "user_id": "string (ref: User._id)",
  "policy_number": "string",
  "claim_type": "Health | Motor | Property",
  "description": "string",
  "amount": float,
  "status": "pending | approved | rejected | under_review",
  "documents": ["array of file paths"],
  "ai_analysis": {
    "fraud_score": 0-100,
    "risk_level": "LOW | MEDIUM | HIGH",
    "risk_factors": ["array"],
    "extracted_data": {},
    "narrative_validation": {},
    "tampering_check": {},
    "recommendation": "string",
    "requires_manual_review": boolean,
    "processed": boolean
  },
  "admin_notes": "string",
  "rejection_reason": "string",
  "approved_amount": float,
  "created_at": datetime,
  "updated_at": datetime,
  "approved_at": datetime (nullable)
}
```

**Indexes**: 
- `claim_id` (unique)
- `user_id`

---

## 🔧 Configuration (`config.py`)

```python
SECRET_KEY = os.getenv('JWT_SECRET')      # JWT signing key
MONGODB_URI = os.getenv('MONGODB_URI')    # MongoDB connection
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')  # Google AI key
MAX_CONTENT_LENGTH = 10 * 1024 * 1024    # 10MB upload limit
UPLOAD_FOLDER = 'uploads'
JWT_EXPIRATION_DAYS = 7

# Fraud Detection Thresholds
HIGH_AMOUNT_THRESHOLD = 500000      # ₹5L
MEDIUM_AMOUNT_THRESHOLD = 200000    # ₹2L
FRAUD_SCORE_AUTO_REJECT = 80
FRAUD_SCORE_AUTO_APPROVE = 30
LOW_AMOUNT_AUTO_APPROVE = 50000
```

---

## 🚦 Error Handling

### Global Error Handlers (`app.py`)

- **404**: Endpoint not found
- **413**: File too large (>10MB)
- **500**: Internal server error (logged)
- **Exception**: Catch-all handler

### Standard Error Response Format:

```json
{
  "error": "Error message",
  "details": "Additional info (optional)"
}
```

---

## 🔍 Utilities

### Validators (`utils/validators.py`)

- `validate_email(email)`: RFC email format
- `validate_phone(phone)`: Indian mobile (10 digits, starts with 6-9)
- `validate_policy_number(policy)`: POL + 8-10 digits
- `validate_claim_amount(amount)`: 0 < amount ≤ ₹1 crore
- `validate_date(date_string)`: YYYY-MM-DD format

### Helpers (`utils/helpers.py`)

- `generate_id(prefix, length)`: Random ID generator
- `format_currency(amount)`: ₹ formatting
- `calculate_days_difference(date1, date2)`: Date arithmetic
- `get_risk_color(risk_level)`: Color codes for UI
- `truncate_text(text, max_length)`: Text truncation

---

## 🎯 Key Features Summary

1. **🔐 JWT Authentication**: Secure token-based auth with role-based access
2. **🤖 AI-Powered Analysis**: Google Gemini extracts & validates documents
3. **🕵️ Fraud Detection**: Multi-factor risk scoring (0-100 scale)
4. **⚡ Auto-Processing**: Smart auto-approve/reject based on risk
5. **📊 Admin Dashboard**: Analytics, user management, claim oversight
6. **🔒 Security**: Password hashing, input validation, file type checks
7. **📁 Document Management**: Secure upload, optimization, storage
8. **🛡️ Error Handling**: Comprehensive error handling with logging

---

## 🚀 Running the Application

```powershell
# Using helper scripts
.\run.ps1                 # Start Flask server
.\seed.ps1                # Seed database with test data
.\test.ps1                # Run tests

# Direct Python commands
& "$env:USERPROFILE\Miniconda3\envs\claimlens\python.exe" app.py
& "$env:USERPROFILE\Miniconda3\envs\claimlens\python.exe" seed_data.py
```

**Server URL**: http://127.0.0.1:5000

---

## 📝 Environment Variables Required

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/claimlens

# JWT Authentication
JWT_SECRET=your-secret-key-here

# Google Gemini AI
GEMINI_API_KEY=your-gemini-api-key

# Optional
FLASK_ENV=development
FLASK_PORT=5000
```

---

## 🧪 Testing

**Test Files**:
- `test_api.py`: API endpoint testing
- `test_upload.py`: Document upload testing

**Run Tests**:
```powershell
& "$env:USERPROFILE\Miniconda3\envs\claimlens\python.exe" -m pytest -v
```

---

## 📚 Dependencies

**Core Framework**:
- Flask 3.1.2 (Web framework)
- Flask-CORS 6.0.1 (Cross-origin requests)
- PyJWT 2.10.1 (JWT tokens)

**Database**:
- PyMongo 4.15.3 (MongoDB driver)

**AI & ML**:
- google-generativeai 0.8.5 (Gemini AI SDK)
- Pillow 12.0.0 (Image processing)

**Security**:
- Werkzeug 3.1.3 (Password hashing, secure filenames)
- python-dotenv 1.2.1 (Environment variables)

---

## 🎓 Development Notes

**Best Practices Used**:
1. Blueprint architecture for modular routes
2. Decorator-based authentication & authorization
3. Singleton pattern for service instances
4. Comprehensive error handling with logging
5. Input validation at multiple layers
6. Secure file handling with sanitization
7. Database indexing for performance
8. AI retry logic with exponential backoff

**Future Enhancements**:
- Rate limiting for API endpoints
- Caching layer (Redis)
- Async processing for large documents
- Email notifications
- Webhook integrations
- PDF generation for reports
- Advanced analytics (ML-based predictions)

---

**Last Updated**: November 4, 2025
**Backend Version**: 1.0.0
**Python Version**: 3.10.19
