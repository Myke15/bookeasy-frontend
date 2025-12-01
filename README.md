# BookEasy - Vue.js Booking Application

A modern Vue.js application for managing appointments and bookings with calendar integration, built with Vue 3, PrimeVue, and Tailwind CSS.

## Features

- 📅 **Interactive Calendar**: Date selection with visual slot availability indicators
- 🕒 **Dynamic Time Slots**: Real-time slot generation based on working hours
- 🔧 **Configurable Settings**: Working days and hours  management
- 🔒 **Secure API Integration**: Token-based authentication with backend services

## Prerequisites

- **Node.js**: v18.20.8 or higher
- **npm**: v10.8 or higher
- **Backend API**: Laravel/PHP backend running with `php artisan serve`

## Setup Steps

1. **Unzip & Go to Project location**
   ```bash
   cd bookeasy
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Copy `.env.example` to `.env` and update the following variables:
   
   ```env
   # API Configuration
   VITE_API_BASE_URL=/api/v1
   VITE_API_TARGET=http://localhost:8000  # URL from 'php artisan serve' command
   VITE_API_TIMEOUT=10000
   VITE_APP_TOKEN=your-backend-api-token  # Must match backend API_TOKEN
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Access the application**
   
   Open [http://localhost:5173](http://localhost:5173) in your browser

## API Integration Documentation

The application integrates with a Laravel backend API for booking management:

### API Security
- Uses `X-App-Token` header for API authentication
- Token must match the `API_TOKEN` in your Laravel `.env` file

### API Endpoints

#### Booking API
- **GET** `/api/v1/booking`
  - Returns booking counts per date for calendar indicators
  - Response: `{ bookings: [{ date: "2025-12-01", count: 5 }, ...] }`

#### Slot API
- **GET** `/api/v1/slot?date={Y-m-d}`
  - Returns available/unavailable slots for a specific date
  - Response: `{ slots: { available: ["09:00", "10:00"], not_available: ["11:00"] } }`

#### Working Hours API
- **GET** `/api/v1/working-hour`
  - Returns working hours configuration
  - Response: `{ working_hours: [{ day: 1, start_time: "09:00", end_time: "17:00", duration: "60", total_slots: 8 }, ...] }`
- **POST** `/api/v1/working-hour`
  - Updates working hours configuration
  - Body: `{ day[], start_time, end_time }`

#### Create Booking
- **POST** `/api/v1/booking`
  - Creates a new booking
  - Body: `{ name, email, service, date, start_at }`

## Project Structure

```
bookeasy/
├── public/                 # Static assets
├── src/
│   ├── components/         # Vue components
│   │   ├── BookingForm.vue # Booking form with validation
│   │   ├── Calendar.vue    # Calendar with slot indicators
│   │   ├── TimeSlots.vue   # Time slot selection
│   │   └── RulesManager.vue # Working hours management
│   ├── pages/              # Page components
│   │   ├── BookingPage.vue # Main booking page
│   │   └── AdminPage.vue   # Admin configuration page
│   ├── services/
│   │   └── api.js          # API service layer
│   ├── store/
│   │   └── index.js        # Pinia store for state management
│   ├── utils/
│   │   └── errorHandler.js # API error handling utilities
│   ├── router/
│   │   └── index.js        # Vue Router configuration
│   └── assets/             # Styles and assets
├── .env                    # Environment variables
├── .env.example           # Environment template
├── vite.config.js         # Vite configuration with proxy
└── package.json           # Dependencies and scripts
```

## Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `VITE_API_BASE_URL` | Base URL for API endpoints | `/api/v1` | Yes |
| `VITE_API_TARGET` | Backend API server URL | `http://localhost:8000` | Yes |
| `VITE_API_TIMEOUT` | API request timeout (ms) | `10000` | No |
| `VITE_APP_TOKEN` | Application authentication token | - | Yes |

