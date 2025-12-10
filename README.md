# **AI Resume Scanner - Assessment Project**

## **📌 Project Overview**
A full-stack AI-powered resume analysis system that scans PDF resumes and matches skills against job requirements using Google Gemini AI.

## **🎯 Core Features**
- ✅ **User Authentication** (Register/Login with JWT)
- ✅ **PDF Resume Upload** (5MB max, PDF only)
- ✅ **AI Skill Extraction** (Deep Seek v3/Huggingface)
- ✅ **Job Role Matching** (5 predefined roles)
- ✅ **Match Analysis** (Percentage, matched/missing skills)
- ✅ **Scan History** (View previous analyses)
- ✅ **Responsive UI** (Dark/Light theme with Shadcn/ui)

## **🛠️ Tech Stack**

### **Backend (Node.js + Express)**
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MySQL 8+ with Sequelize ORM
- **AI Integration**: Deepseek V3/ huggingface Api
- **Authentication**: JWT + bcrypt
- **File Handling**: Multer + pdf-parse
- **Validation**: Zod schemas

### **Frontend (React + Vite)**
- **Framework**: React 18 with Vite
- **UI Library**: Shadcn/ui components
- **Styling**: Tailwind CSS
- **State Management**: React Context
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Charts**: Recharts

## **🚀 Quick Start Guide**

### **1. Prerequisites**
```bash
# Required Software
- Node.js 18+
- MySQL 8+
- Huggingface API Key

# Get Gemini API Key:
1. Go to https://huggingface.co/
2. Sign in 
3. Create new API key From  /settings/tokens
4. Copy the key
```

### **2. Backend Setup**
```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Edit .env file with:
PORT=5000
DB_HOST=localhost
DB_PORT=55000
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=resume_scanner
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
CLIENT_URL=http://localhost:5173
HUGGINGFACE_API_KEY=xxxxxxx

# Create database
mysql -u root -p
CREATE DATABASE resume_scanner;

# Start backend
npm run dev
# Server: http://localhost:5000
```

### **3. Frontend Setup**
```bash
cd frontend

# Install dependencies
npm install

# Configure API URL
echo "VITE_API_URL=http://localhost:5000/api" > .env.local

# Start frontend
npm run dev
# App: http://localhost:5173
```

## **📁 Project Structure**
```
resume-scanner/
├── backend/                 # Node.js API server
│   ├── src/
│   │   ├── config/         # Database config
│   │   ├── controllers/    # API controllers
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Gemini AI service
│   │   └── middleware/     # Auth & upload
│   └── server.js          # Entry point
│
├── frontend/              # React application
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── context/       # React context
│   │   ├── api/          # API client
│   │   └── App.jsx       # Main app
│   └── package.json
│
└── README.md
```


## **📝 Assessment Requirements Checklist**

### **✅ Mandatory Features**
- [x] User registration and login
- [x] PDF resume upload only
- [x] AI skill extraction (Gemini)
- [x] Job role selection dropdown
- [x] Match percentage calculation
- [x] Show matched/missing skills
- [x] Scan history page
- [x] JWT authentication
- [x] Dashboard UI

### **✅ Technical Requirements**
- [x] Backend: Node.js + Express
- [x] Frontend: React (JavaScript)
- [x] Database: MySQL with Sequelize
- [x] AI: Google Gemini with structured output
- [x] UI: Shadcn/ui components
- [x] Charts: Optional (Recharts included)
