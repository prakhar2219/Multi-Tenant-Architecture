# Clinic SaaS: Multi-Tenant Clinic Management System

A unified platform for physiotherapy, chiropractic, and medical clinic management. This project implements a modern multi-tenant SaaS architecture enabling clinics (tenants) to manage staff, branch locations, patients, appointments, exercise prescriptions, and billing.

---

## 🏛️ System Architecture

```mermaid
graph TD
    ClientWeb[React Web App - Admin/Staff] -->|HTTP/JSON| Backend[Express API Server]
    ClientMobile[Expo Mobile App - Patients] -->|HTTP/JSON| Backend
    Backend -->|Multi-Tenant Middleware| DB[(MongoDB database)]
    Backend -->|API| Razorpay[Razorpay Payments]
```

---

## 📂 Project Structure

```text
multi_tenant_project/
├── backend/            # Express.js REST API
│   ├── src/
│   │   ├── config/     # Database and service connections
│   │   ├── middleware/ # Multi-tenant and authentication middleware
│   │   ├── modules/    # Clinic, User, Appointment, Exercise, Payment modules
│   │   └── services/   # Helper utilities (scope, email, etc.)
│   └── package.json
│
├── frontend/           # React + Vite web dashboard (Admin, Therapists, Receptionists)
│   ├── src/
│   │   ├── components/ # Common UI elements
│   │   ├── views/      # Staff & Admin Dashboards
│   │   └── App.jsx
│   └── package.json
│
└── patient-mobile/     # Expo React Native App (for Clinic Patients)
    ├── App.js          # Exercise tracking, appointment scheduler, recovery progress
    └── package.json
```

---

## ⚙️ Prerequisites

Ensure you have the following installed on your machine:
- **Node.js** (v18.x or higher)
- **MongoDB Server** (v7.x or higher)
- **Android SDK / ADB** (for running the patient-mobile app on an Android device or emulator)

---

## 🚀 Running the Project

### 1. Database Configuration
By default, the backend connects to MongoDB at `mongodb://localhost:27017/multi_tenant_clinic`.
A local MongoDB instance is started automatically during development:
- Database path: `./data`

### 2. Backend API
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server in development mode (port `5000` with nodemon auto-restart):
   ```bash
   npm run dev
   ```

### 3. Frontend Web Dashboard
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite dev server (port `5173`):
   ```bash
   npm run dev
   ```

### 4. Patient Mobile Application (React Native)
1. Navigate to the `patient-mobile` directory:
   ```bash
   cd patient-mobile
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start Expo and open on your connected Android device/emulator:
   ```bash
   npm run android
   ```

---

## 🔑 Default Credentials (Seeded)

The database includes the following default accounts for testing purposes (all default passwords are `admin123`, `therapist123`, `receptionist123`, or `patient123` as listed):

### 🌐 Platform Level
- **Platform Super Admin**: `superadmin@platform.com` | Password: `superadmin123`

### 🏥 Tenant A: Apex Physiotherapy (Clinic Code: `APEX01`)
- **Clinic Admin**: `apex.admin@apex.com` | Password: `admin123`
- **Branch Admin**: `rahul@apex.com` | Password: `admin123`
- **Therapist**: `john.therapist@apex.com` | Password: `therapist123`
- **Receptionist**: `receptionist@apex.com` | Password: `receptionist123`
- **Patient**: `patient1@apex.com` | Password: `patient123`
- **Patient 2**: `patient2@apex.com` | Password: `patient123`

### 🏥 Tenant B: BackInMotion Chiropractic (Clinic Code: `MOTION02`)
- **Clinic Admin**: `motion.admin@motion.com` | Password: `admin123`
- **Therapist**: `charlie.chiro@motion.com` | Password: `therapist123`
- **Patient**: `patient@motion.com` | Password: `patient123`
