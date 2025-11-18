# TaskSync 

A modern full-stack application for task and item management, built with FastAPI and React.

## Features

- Full CRUD operations for tasks/items
- External API integration example
- Responsive design with Tailwind CSS
- Secure authentication-based routing

## Quick Start

### Backend Setup

```bash
cd backend

python -m venv venv
venv\Scripts\activate

pip install -r requirements.txt

uvicorn app.main:app --reload
```
Backend runs on `http://localhost:8000`

### Frontend Setup

```bash
cd frontend

npm install

npm run dev
```
Frontend runs on `http://localhost:5173`