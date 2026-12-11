# JobConnect – Backend

## About the Project
JobConnect Backend is developed using Python and Django REST Framework. It provides REST APIs for user authentication, job management, job applications, and profile management.

## Technologies Used
- Python
- Django
- Django REST Framework
- MySQL
- JWT Authentication
- Django CORS Headers

## Features
- User Registration API
- User Login API
- JWT Authentication
- User Profile Management
- Job Listing API
- Job Search and Filtering
- Job Application API
- Admin Dashboard
- Database Integration

## Project Structure
```text
backend/
├── JobProject/
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── accounts/
├── jobs/
├── manage.py
└── requirements.txt
```

## API Base URL
https://jobconnect-12.onrender.com/api/

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/accounts/register/` | User Registration |
| POST | `/api/accounts/login/` | User Login |
| GET | `/api/accounts/profile/` | User Profile |
| GET | `/api/jobs/` | View Jobs |
| GET | `/api/applications/` | View Applications |

## Installation and Setup

### 1. Clone Repository
```bash
git clone https://github.com/radhiga-prog/JobConnect_Full_Project.git
```

### 2. Navigate to Backend
```bash
cd JobConnect_Full_Project/backend
```

### 3. Create Virtual Environment
```bash
python -m venv .venv
```

### 4. Activate Virtual Environment
```bash
.venv\Scripts\activate
```

### 5. Install Dependencies
```bash
pip install -r requirements.txt
```

### 6. Configure Environment Variables
Create a `.env` file and configure the required Django and database environment variables. Never upload this file to GitHub.

### 7. Run Migrations
```bash
python manage.py migrate
```

### 8. Start Development Server
```bash
python manage.py runserver
```

## Admin Panel
https://jobconnect-12.onrender.com/admin/

## Deployment
- Backend Hosting: Render
- Database: Aiven MySQL

## Author
**Radhiga Sivakumar**

B.Tech – Information Technology

## License
This project is developed for educational purposes.
