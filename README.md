# Attendance Request System

A full-stack web application for managing attendance requests with user authentication, timetable management, and analytics dashboard.

## Features

- **User Management** - Register, login, and manage user profiles
- **Attendance Requests** - Submit and track attendance requests with proof attachments
- **Timetable Management** - Manage and view class/event timetables
- **Event Types** - Configure different types of events
- **Analytics Dashboard** - Track attendance statistics and trends
- **CSV Import** - Bulk import student data
- **PDF Generation** - Generate attendance reports as PDF
- **Role-based Access** - Different permissions for students and administrators

## Tech Stack

### Backend
- **Node.js** with Express.js
- **Sequelize** ORM with database migrations
- **PostgreSQL/MySQL** database
- **JWT** authentication
- **Multer** for file uploads

### Frontend
- **React** with Vite
- **Context API** for state management (Auth & Theme)
- **Modern UI Components** with responsive design
- **RESTful API** integration

## Project Structure

```
AttendanceRequest/
├── backend/
│   ├── config/          # Database and Sequelize configuration
│   ├── controllers/     # Route handlers
│   ├── middleware/      # Authentication and file upload middleware
│   ├── migrations/      # Database schema migrations
│   ├── models/          # Sequelize data models
│   ├── routes/          # API route definitions
│   ├── seed/            # Database seeding scripts
│   ├── uploads/         # Uploaded files storage
│   ├── utils/           # Helper utilities (PDF generator)
│   ├── server.js        # Express server entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable React components
│   │   ├── context/     # Auth and Theme context
│   │   ├── pages/       # Page components
│   │   ├── services/    # API service calls
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
│
├── scripts/             # Development scripts
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- PostgreSQL/MySQL database

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
Create a `.env` file with the following variables:
```
DATABASE_URL=your_database_url
JWT_SECRET=your_jwt_secret
PORT=5000
NODE_ENV=development
```

4. Run database migrations:
```bash
npm run migrate
```

5. Seed initial data (optional):
```bash
npm run seed
```

6. Start the server:
```bash
npm start
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```
VITE_API_URL=http://localhost:5000/api
```

4. Start development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## API Routes

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/change-password` - Change user password

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Attendance Requests
- `POST /api/requests` - Create new request
- `GET /api/requests` - Get all requests
- `GET /api/requests/:id` - Get request details
- `PUT /api/requests/:id` - Update request
- `DELETE /api/requests/:id` - Delete request

### Timetables
- `GET /api/timetables` - Get all timetables
- `POST /api/timetables` - Create timetable
- `PUT /api/timetables/:id` - Update timetable
- `DELETE /api/timetables/:id` - Delete timetable

### Analytics
- `GET /api/analytics/summary` - Get analytics summary
- `GET /api/analytics/trends` - Get attendance trends

### Event Types
- `GET /api/event-types` - Get all event types
- `POST /api/event-types` - Create event type
- `PUT /api/event-types/:id` - Update event type
- `DELETE /api/event-types/:id` - Delete event type

## Development Scripts

### Backend
- `npm start` - Start server
- `npm run migrate` - Run database migrations
- `npm run seed` - Seed database with initial data

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## File Upload Directories

- `/uploads/csv/` - CSV import files
- `/uploads/proofs/` - Attendance request proof documents
- `/uploads/timetables/` - Timetable files

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/attendance_db
JWT_SECRET=your_secret_key_here
PORT=5000
NODE_ENV=development
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

## Database Models

- **User** - User accounts and profiles
- **AttendanceRequest** - Attendance request submissions
- **EventType** - Types of events
- **Timetable** - Class/event schedules
- **AnalyticsLog** - Attendance statistics

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@attendancerequest.com or open an issue on GitHub.
