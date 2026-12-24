
# MediCare – Doctor Appointment System

MediCare is a full-stack Doctor Appointment System where patients can find doctors, book appointments, and make payments. Doctors can manage appointments, and administrators can manage users, doctors, appointments, and payments.

## Live Website

https://doctor-apoinment-client1.vercel.app

## Backend API

https://doctor-apoinment-server.onrender.com

## GitHub Repositories

Frontend: https://github.com/asuroviakter512-netizen/doctor-apoinment-client

Backend: https://github.com/asuroviakter512-netizen/doctor-apoinment-server

## Technologies Used

- Next.js 16
- React
- TypeScript
- Tailwind CSS
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Google OAuth
- SSLCommerz Sandbox Payment Gateway

## User Roles

### Patient
- Register and login.
- Login with Google.
- Browse available doctors.
- View doctor details.
- Book appointments.
- View appointment history.
- Cancel appointments.
- Make appointment payments.

### Doctor
- View doctor dashboard.
- Manage own doctor profile.
- View appointments.
- Update appointment status.

### Admin
- View dashboard statistics.
- Manage users and user roles.
- Block user accounts.
- Create and manage doctor profiles.
- View all appointments.
- View payment history.

## Main Features

- Responsive user interface.
- Email and password authentication.
- Google authentication.
- Role-based dashboards.
- Doctor search and browsing.
- Appointment booking.
- Appointment status management.
- Payment integration with SSLCommerz sandbox.
- Admin management system.
- Protected routes and API requests.
- Loading, error, and empty states.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/asuroviakter512-netizen/doctor-apoinment-client.git
```

### 2. Go to the Project Folder

```bash
cd doctor-apoinment-client
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

Add:

```env
NEXT_PUBLIC_API_URL=https://doctor-apoinment-server.onrender.com
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
```

Use your own Google OAuth Client ID.

Never upload secret credentials to GitHub.

### 5. Run the Development Server

```bash
npm run dev
```

Open:

http://localhost:3000

### 6. Build for Production

```bash
npm run build
```

## Authentication and Token Storage

After successful login, the frontend stores the JWT token and user information in browser localStorage.

The token is sent to protected backend APIs using the Authorization header:

`Authorization: Bearer <token>`

localStorage is used to make the token available to client-side API requests and maintain the login session across page navigation and reloads.

The backend verifies the token and checks user roles before allowing access to protected resources.

## Payment Information

The application integrates the SSLCommerz Sandbox Payment Gateway for testing appointment payments.

The backend verifies payment information before confirming a successful payment.

## Deployment

Frontend: Vercel

Backend: Render

Live Website:
https://doctor-apoinment-client1.vercel.app

## Project Purpose

This project was developed as an academic full-stack web development assignment to demonstrate frontend development, backend API integration, authentication, role-based access control, database management, appointment booking, and payment integration.
