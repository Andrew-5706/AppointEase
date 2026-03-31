# AppointEase 🗓️

AppointEase is a comprehensive, enterprise-grade appointment booking platform. It features a robust Node.js backend, a responsive React web dashboard, and a native Android application, all synchronized to provide a seamless scheduling experience for Customers, Providers, and Admins.

## 🚀 Key Features

### Core Booking Engine
- **Atomic Slot Reservation**: Uses MongoDB transactions to prevent double-bookings under concurrent load.
- **Dynamic Availability**: Real-time slot generation based on provider working hours, service duration, and existing appointments.
- **Conflict Detection**: Automated validation ensures no overlapping appointments for the same provider.

### Multi-Role Dashboards
- **Customer**: Browse services, book slots, manage upcoming/past appointments, and receive automated reminders.
- **Provider**: Manage service catalog, set custom availability windows, track daily schedules, and update booking statuses.
- **Admin**: Oversight of all users and platform-wide appointments, with account activation/deactivation controls.

### Real-Time Communication
- **Push Notifications**: Integrated with Firebase Cloud Messaging (FCM) for instant mobile alerts on new bookings and status changes.
- **Automated Emailing**: Automated HTML notifications for every stage of the appointment lifecycle.
- **Reminder Job**: Background cron job that sends a "24-hour reminder" to customers before their scheduled time.

### Security & Trust
- **JWT Auth with Rotation**: Secure authentication using short-lived Access Tokens and long-lived Refresh Tokens.
- **Hardened API**: Protected against NoSQL injection, brute-force attacks (rate limiting), and unauthorized access (RBAC).
- **Review System**: Integrated ratings and reviews with automated average calculation per service.

## 🛠️ Tech Stack

### Backend
- **Node.js & Express**: API framework.
- **MongoDB & Mongoose**: Database and modeling.
- **Firebase Admin**: Push notification engine.
- **Jest & Supertest**: Unit and integration testing.
- **Swagger/OpenAPI**: Interactive API documentation.

### Frontend (Web)
- **React & Vite**: Fast UI development.
- **Tailwind CSS**: Modern, responsive styling.
- **React Query**: Server state management and caching.
- **Zustand**: Lightweight global state management.

### Mobile (Android)
- **Kotlin & Jetpack Compose**: Modern declarative UI.
- **Retrofit & Moshi**: Networking and JSON parsing.
- **Firebase Messaging**: Mobile notification integration.

## 📦 Deployment & CI/CD
- **Backend**: Deployed on **Render**.
- **Frontend**: Deployed on **Vercel**.
- **CI/CD**: Fully automated pipeline using **GitHub Actions** (Lint -> Test -> Build -> Deploy).

---

## 🛠️ Local Setup

1. **Clone the repository**
2. **Backend**:
   ```bash
   cd server
   npm install
   npm run dev
   ```
3. **Frontend**:
   ```bash
   cd client
   npm install
   npm run dev
   ```
4. **Android**: Open the `app/` folder in Android Studio and sync with Gradle.

## 📄 API Documentation
Access the interactive Swagger UI at: `https://your-api-url.render.com/api/v1/docs`

---
*Built with ❤️ for professional appointment management.*
