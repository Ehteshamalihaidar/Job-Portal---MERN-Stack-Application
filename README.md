# 💼 Job Portal

A comprehensive full-stack web application for connecting job seekers with employers. Streamline the job application process with features for posting jobs, managing applications, and tracking placements.

![Node](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)
![React](https://img.shields.io/badge/react-18.x-61dafb)

## ✨ Features

- 🔐 **User Authentication** - Secure registration and login with JWT
- 👨‍🎓 **Student Dashboard** - Apply for jobs, track applications, and manage profiles
- 🏢 **Company Management** - Employers can post and manage job listings
- 📋 **Job Listings** - Browse and search available job opportunities
- 📄 **Application Management** - Submit applications, track status, and withdraw if needed
- 👑 **Admin Dashboard** - Comprehensive admin panel for managing users, jobs, and analytics
- 📢 **Announcements** - Post and manage announcements for students
- 📊 **Analytics & Reports** - View statistics, placement trends, and generate reports
- 📧 **Email Notifications** - Automated emails for applications and updates
- 📎 **File Uploads** - Resume uploads and job attachments support
- 📅 **Placement Calendar** - Track placement schedules and events
- 🔄 **Bulk Operations** - Bulk email sending and application status updates
- 📈 **Excel Exports** - Export student data and applications to Excel
- 📄 **PDF Generation** - Generate reports and resumes in PDF format
- 📱 **Responsive Design** - Mobile-friendly interface

## 🚀 Tech Stack

### Frontend
- **React** - UI library for building interactive interfaces
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Formik & Yup** - Form handling and validation
- **React Icons** - Beautiful icon library
- **Recharts** - Data visualization components
- **React Toastify** - Toast notifications
- **CSS3** - Modern styling

### Backend
- **Node.js** - JavaScript runtime environment
- **Express.js** - Fast, unopinionated web framework
- **MongoDB** - NoSQL database for flexible data storage
- **Mongoose** - Elegant MongoDB object modeling
- **JWT** - Secure token-based authentication
- **bcryptjs** - Password hashing for security
- **Multer** - File upload handling
- **Nodemailer** - Email sending functionality
- **Node-cron** - Task scheduling
- **ExcelJS** - Excel file generation
- **PDF-lib** - PDF manipulation

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (v14 or higher)
- npm or yarn package manager
- MongoDB Community Server ([Download here](https://www.mongodb.com/try/download/community))

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/Ehteshamalihaidar/Job-Portal---MERN-Stack-Application.git
cd Job-Portal---MERN-Stack-Application
```

### 2. Backend Setup

Navigate to the server directory and install dependencies:

```bash
cd server
npm install
```

Create a `.env` file in the `server` directory:

```env
PORT=5000

MONGO_URI=mongodb://127.0.0.1:27017/job-portal

JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=7d

EMAIL_USER=
EMAIL_PASS=
EMAIL_FROM=

CLIENT_URL=http://localhost:3000

NODE_ENV=development
```

### 3. Frontend Setup

Navigate to the client directory and install dependencies:

```bash
cd ../client
npm install
```

Create a `.env` file in the `client` directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

The client is configured with a proxy to the backend server.

## 🏃 Running the Application

### Start MongoDB

Make sure MongoDB is running before starting the server:

1. Open **MongoDB Compass** (installed with MongoDB Community Server)
2. Connect to `127.0.0.1:27017`
3. Ensure the connection is successful before proceeding

### Start Backend Server

```bash
cd server
npm run dev
```

The server will run on `http://localhost:5000`

### Start Frontend Development Server

```bash
cd client
npm start
```

The app will open in your browser at `http://localhost:3000`

## 📁 Project Structure

```
Job-Portal---MERN-Stack-Application/
│
├── client/                          # React frontend
│   ├── node_modules/               # Frontend dependencies
│   ├── public/                     # Public static files
│   ├── src/
│   │   ├── components/             # React components
│   │   ├── context/                # React Context (Auth)
│   │   ├── pages/                  # Page components
│   │   ├── styles/                 # CSS stylesheets
│   │   ├── utils/                  # Utility functions
│   │   ├── App.jsx                 # Main App component
│   │   └── index.js                # Entry point
│   ├── .env                        # Environment variables
│   ├── package-lock.json           # Dependency lock file
│   └── package.json                # Frontend dependencies
│
├── server/                          # Node.js backend
│   ├── config/                     # Database configuration
│   ├── controllers/                # Business logic
│   ├── middleware/                 # Custom middleware
│   ├── models/                     # MongoDB schemas
│   ├── node_modules/               # Backend dependencies
│   ├── routes/                     # API routes
│   ├── uploads/                    # File uploads directory
│   ├── utils/                      # Helper functions
│   ├── .env                        # Environment variables
│   ├── package-lock.json           # Dependency lock file
│   ├── package.json                # Backend dependencies
│   └── server.js                   # Entry point
│
├── .gitignore                      # Git ignore file
└── README.md                       # Project documentation
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)
- `POST /api/auth/logout` - Logout user (protected)

### Jobs
- `GET /api/jobs` - Get all jobs (protected)
- `GET /api/jobs/:id` - Get job details (protected)

### Applications
- `POST /api/applications/apply/:jobId` - Apply for a job (student)
- `GET /api/applications/my-applications` - Get user's applications (student)
- `GET /api/applications/:id` - Get application details (student/admin)
- `DELETE /api/applications/:id` - Withdraw application (student)

### Admin
- `POST /api/admin/jobs` - Create job (admin)
- `PUT /api/admin/jobs/:id` - Update job (admin)
- `DELETE /api/admin/jobs/:id` - Delete job (admin)
- `GET /api/admin/jobs` - Get all jobs (admin)
- `GET /api/admin/jobs/:id/applications` - Get job applications (admin)
- `GET /api/admin/applications` - Get all applications (admin)
- `PUT /api/admin/applications/:id/status` - Update application status (admin)
- `GET /api/admin/students` - Get all students (admin)
- `GET /api/admin/students/:id` - Get student details (admin)
- `GET /api/admin/stats` - Get dashboard statistics (admin)
- `POST /api/admin/policy` - Create/update policy (admin)
- `GET /api/admin/policy` - Get policy (admin)
- `GET /api/admin/download-resume/:id` - Download resume (admin)
- `POST /api/admin/bulk-email` - Send bulk email (admin)
- `GET /api/admin/export-students` - Export students to Excel (admin)
- `GET /api/admin/export-applications` - Export applications to Excel (admin)
- `GET /api/admin/placement-stats` - Get placement statistics (admin)

### Companies
- `POST /api/companies` - Create company (admin)
- `GET /api/companies` - Get all companies
- `GET /api/companies/:id` - Get company details
- `PUT /api/companies/:id` - Update company (admin)
- `DELETE /api/companies/:id` - Delete company (admin)

### Announcements
- `POST /api/announcements` - Create announcement (admin)
- `GET /api/announcements` - Get all announcements
- `GET /api/announcements/:id` - Get announcement details
- `PUT /api/announcements/:id` - Update announcement (admin)
- `DELETE /api/announcements/:id` - Delete announcement (admin)

### Students
- `GET /api/student/profile` - Get student profile (student)
- `PUT /api/student/profile` - Update student profile (student)
- `POST /api/student/resume` - Upload resume (student)

### Health Check
- `GET /api/health` - Server health check

## 🎯 Key Features Explained

### Role-Based Access Control
The application supports two user roles: Student and Admin. Each role has specific permissions and access to different features.

### Job Application Workflow
1. Students can browse and search for jobs
2. Apply for jobs with resume upload
3. Track application status (Pending, Reviewed, Accepted, Rejected)
4. Withdraw applications if needed

### Admin Dashboard
Comprehensive admin panel with:
- User and job management
- Application review and status updates
- Analytics and placement statistics
- Bulk operations for efficiency
- Report generation and exports

### File Management
- Resume uploads for students
- Job attachment support
- Secure file storage with proper access controls

### Email Integration
Automated email notifications for:
- Application submissions
- Status updates
- Bulk communications to students

### Data Export
- Excel exports for student data and applications
- PDF generation for reports and resumes

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 💬 Support

For support, open an issue on GitHub.

## 🚧 Future Enhancements

- Real-time notifications with WebSockets
- Advanced search and filtering for jobs
- Interview scheduling system
- Video resume support
- Mobile app (React Native)
- Multi-language support
- Integration with job boards APIs
- Advanced analytics with machine learning
- Referral system
- Alumni network features
- Integration with LinkedIn and other platforms

## 🙏 Acknowledgments

Built to streamline the job placement process and connect talented individuals with great opportunities.

---

Made with ❤️ for efficient job placement management.
