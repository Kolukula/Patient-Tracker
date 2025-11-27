# Patient Inbound Management Tracker

A full-stack application for managing patient check-ins, tracking visits, and analyzing healthcare facility efficiency.

##  System Architecture

Frontend (React) ↔️ Backend (Node.js/Express) ↔️ Database (MySQL)


### 1. Database Setup

```sql
-- Run the migration.sql file in your MySQL database
CREATE DATABASE IF NOT EXISTS patient_inbound CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE patient_inbound;

-- Create tables (see migration.sql for full schema)
```

### 2. Backend Setup

**Start Backend:**
```bash
npm run dev
```
Backend will run on `http://localhost:3000`

### 3. Frontend Setup

```bash
# Clone and setup frontend
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Frontend will run on `http://localhost:5173`

## 📁 Project Structure

### Backend Structure
```
backend/
├── index.js                 # Main server entry point
├── utils/
│   ├── db.js               # Database connection pool
│   └── phone.js            # Phone number normalization
├── models/
│   ├── patientModel.js     # Patient data operations
│   └── inboundModel.js     # Visit tracking operations
├── controllers/
│   ├── patientController.js # Patient API handlers
│   └── inboundController.js # Visit API handlers
├── routes/
│   ├── patientRoutes.js    # Patient API routes
│   └── inboundRoutes.js    # Visit API routes
├── services/
│   └── analyticsService.js # Analytics and reporting
└── migration.sql           # Database schema
```

### Frontend Structure
```
frontend/
├── src/
│   ├── main.jsx            # React app entry point
│   ├── App.jsx             # Main app component with routing
│   ├── api.js              # API service functions
│   ├── pages/
│   │   ├── Home.jsx        # Dashboard with analytics
│   │   ├── PatientsPage.jsx # Patient management
│   │   ├── InboundPage.jsx # Today's visits
│   │   └── Patient.jsx     # Individual patient details
│   └── components/
│       ├── Layout.jsx      # Main layout wrapper
│       ├── Sidebar.jsx     # Navigation sidebar
│       ├── AnalyticsChart.jsx # Data visualization
│       ├── CheckInForm.jsx # Patient check-in forms
│       ├── InboundList.jsx # Visit list display
│       ├── PatientCard.jsx # Patient summary cards
│       ├── PatientSearchBar.jsx # Search functionality
│       ├── QuickCreate.jsx # Quick patient creation
│       └── Toast.jsx       # Notifications
```

## 🗄️ Database Schema

### Patients Table
- `id` - Primary key
- `first_name`, `last_name` - Patient names
- `dob` - Date of birth
- `phones` - Original phone numbers
- `normalized_phones` - Search-optimized phone numbers
- `email` - Contact email
- `medical_alerts` - Important medical notes

### Inbound Visits Table
- `id` - Primary key
- `patient_id` - Foreign key to patients
- `visit_type` - Appointment type (walk_in, appointment, etc.)
- `status` - Current status (checked_in, with_provider, completed)
- `reason_for_visit` - Visit purpose
- `provider` - Assigned healthcare provider
- `checked_in_at`, `seen_by_provider_at`, `completed_at` - Timestamps
- `version` - Optimistic locking for concurrent updates

## 🔌 API Endpoints

### Patient Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/patients` | Create new patient |
| `GET` | `/api/patients?phone=...` | Search patients by phone |
| `GET` | `/api/patients/all` | Get all patients |

### Visit Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/inbound` | Create new visit |
| `PUT` | `/api/inbound/:id/status` | Update visit status |
| `GET` | `/api/inbound/today` | Get today's visits |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/analytics/daily-intake` | Last 7 days patient arrivals |
| `GET` | `/api/analytics/flow-efficiency` | Wait time analytics |
| `GET` | `/api/analytics/today` | Today's summary metrics |

## 🎯 Key Features

### 📊 Dashboard
- Real-time patient arrival metrics
- Flow efficiency analytics
- Wait time distribution charts
- Daily performance indicators

### 👥 Patient Management
- Patient search by phone or name
- Quick patient creation
- Patient history tracking
- Contact information management

### 📋 Visit Tracking
- Real-time check-in system
- Status updates (checked_in → with_provider → completed)
- Provider assignment
- Visit reason tracking
- Optimistic locking for concurrent updates

### 🔍 Search & Filter
- Full-text phone number search
- Patient name search
- Visit type filtering
- Status-based filtering
- Provider search

## 🛠️ Development

### Backend Development
```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Run tests
npm test
```

### Frontend Development
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🔧 Configuration

### Database Configuration
Ensure MySQL is running and update the `.env` file with your database credentials:

```env
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=patient_inbound
DB_PORT=3306
```

### Frontend Configuration
Update the API base URL in frontend `.env`:

```env
VITE_API_BASE=http://localhost:3000/api
```

