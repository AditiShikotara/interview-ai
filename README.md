# Interview AI – AI-Powered Interview Preparation Platform

An AI-powered platform that helps candidates prepare for job interviews by analyzing their resume, self-description, and job description to generate personalized interview preparation reports and professional resumes.

## 🚀 Features

- **AI-Powered Interview Analysis:** Analyze resumes and job descriptions using Google Gemini AI.
- **Resume Analysis:** Extract candidate information from uploaded PDF resumes.
- **Match Score:** Get an AI-generated compatibility score for a job role.
- **Technical Questions:** Generate role-specific technical interview questions with answers and explanations.
- **Behavioral Questions:** Prepare for behavioral interviews with personalized questions and answers.
- **Skill Gap Analysis:** Identify missing skills and areas that need improvement.
- **7-Day Preparation Plan:** Get a structured interview preparation roadmap.
- **Resume PDF Generation:** Generate a professional, ATS-friendly resume in PDF format.
- **Authentication:** User authentication and personalized interview reports.
- **Report Management:** Generate, view, and access previous interview reports.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- React Router
- Axios
- SCSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Google Gemini AI
- Puppeteer
- PDF parsing

## 📁 Project Structure

```text
YT-GENAI/
│
├── Backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   └── services/
│   ├── package.json
│   └── .env.example
│
├── Frontend/
│   ├── src/
│   │   ├── features/
│   │   ├── components/
│   │   └── ...
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/interview-ai-yt.git
cd interview-ai-yt
```

### 2. Setup Backend

```bash
cd Backend
npm install
```

Create a `.env` file in the Backend folder and configure your required environment variables.

```env
GOOGLE_GENAI_API_KEY=your_gemini_api_key
```

Add your MongoDB connection and other required backend configuration variables as well.

Start the backend using the appropriate script from `package.json`.

### 3. Setup Frontend

Open another terminal:

```bash
cd Frontend
npm install
```

Create a `.env` file and configure the backend API URL:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

## 📖 How It Works

1. Register or log in to the platform.
2. Upload your resume in PDF format.
3. Enter the job description.
4. Provide your self-description.
5. Generate your personalized interview preparation report.
6. Review your match score, technical questions, behavioral questions, and skill gaps.
7. Follow the 7-day preparation roadmap.
8. Generate and download your professional resume PDF.

## 🔐 Environment Variables

Keep your API keys, database credentials, and other sensitive configuration values inside `.env` files.

**Never commit `.env` files or secret API keys to GitHub.**

## 🎯 Project Goal

The goal of Interview AI is to make interview preparation smarter and more personalized by using artificial intelligence to help candidates understand their strengths, identify skill gaps, and prepare confidently for job opportunities.

