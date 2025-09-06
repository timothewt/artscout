# ArtScout

> Discover artworks tailored just for you.

[![Python](https://img.shields.io/badge/python-3.11+-green.svg)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-005571?logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-%2320232a.svg?logo=react&logoColor=%2361DAFB)](https://react.dev/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=fff)](https://www.docker.com/)

## ✨ Features
---

- **🎨 Artwork Discovery**: Browse through a curated collection of 81,000+ artworks from various artists and genres
- **🔍 Smart Search**: Full-text search across artwork titles, artists, and genres with instant results
- **🤖 AI-Powered Recommendations**: Get personalized artwork suggestions based on your likes using deep learning models
- **❤️ Like System**: Save your favorite artworks and get better recommendations over time
- **🎲 Feeling Lucky**: Discover random artworks when you're in an exploratory mood
- **🚀 Fast & Responsive**: Modern React frontend with optimized API performance
- **🐳 Docker Ready**: One-command deployment with automatic database initialization
- **🔒 Production Ready**: Scalable FastAPI backend with health checks and proper error handling

## 🏗️ Architecture
---

```
artscout/
├── backend/                    # FastAPI backend server
│   ├── api/                   # REST API endpoints and routing
│   ├── db/                    # Database queries and connection management
│   ├── models/                # SQLAlchemy models and Pydantic schemas
│   ├── services/              # Business logic and recommendation engine
│   ├── tests/                 # Backend test suite
│   └── utils/                 # Helper functions and utilities
├── frontend/                   # React web application
│   ├── public/                # Static assets and manifest
│   └── src/                   # Source code
│       ├── assets/            # Images, fonts, and static resources
│       ├── components/        # React components
│       │   ├── artwork/       # Artwork-specific components
│       │   ├── layout/        # Layout and navigation components
│       │   ├── modals/        # Modal dialogs and overlays
│       │   └── ui/            # Reusable UI components
│       ├── contexts/          # React context providers
│       ├── hooks/             # Custom React hooks
│       ├── pages/             # Route-level page components
│       ├── services/          # API client and external services
│       ├── types/             # TypeScript type definitions
│       └── utils/             # Frontend utility functions
├── docker-compose.yml         # Production deployment configuration
└── pyproject.toml             # Project dependencies and configuration
```

## 🚀 Quick Start
---

### Prerequisites

Ensure you have the following installed:

- **Python 3.11+** - [Download Python](https://python.org/downloads/)
- **Node.js 16+** - [Download Node.js](https://nodejs.org/) (for web frontend)
- **Git** - [Install Git](https://git-scm.com/downloads)
- **Docker** (optional) - [Install Docker](https://docs.docker.com/get-docker/) (for production deployment)

### 🐳 Production Setup (Docker - Recommended)

The fastest way to get ArtScout running with automatic database setup:

1. **Clone**
   ```bash
   git clone https://gitlab.com/timothewt/artscout.git
   cd artscout 
   ```

2. **Set the environment variables**

   Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   # Edit .env to set your API URLs for Cloudflare tunnels if needed
   ```

3. **Build and launch**

   ```bash
   # Clean start (recommended)
   docker compose down -v
   docker compose build --no-cache
   docker compose up
   ```

   The first startup will:
   - 🏗️ Build the containers
   - 🎨 Initialize the database with 81,000+ artworks
   - 🔍 Create search indexes
   - 🚀 Start the application

4. **Access the app**

   - **Frontend**: `http://localhost:3000`
   - **Backend API**: `http://localhost:8000`
   - **API Docs**: `http://localhost:8000/docs`

### 🛠️ Development Setup

For local development and customization:

1. **Clone the repository**
   ```bash
   git clone https://gitlab.com/timothewt/artscout.git
   cd artscout
   ```

2. **Install Python dependencies**
   
   Choose the installation that matches your needs:
   
   ```bash
   # Base installation
   pip install -e .
   
   # For app development
   pip install -e ".[dev]"
   ```

3. **Initialize the database**
   
   **Important**: You need to populate the database before starting the backend:
   
   ```bash
   # Make sure you have the artwork data in the data/ directory
   # Then run the database initialization script
   python scripts/init_database.py
   ```
   
   This will:
   - Create the SQLite database tables
   - Import all artwork metadata from `data/metadata.csv`
   - Set up the full-text search index
   - Process 81,000+ artworks with progress indicators

4. **Install frontend dependencies**
   ```bash
   cd ./frontend
   npm install
   cd ../
   ```

5. **Start the development servers**
   
   **Backend (Terminal 1):**
   ```bash
   uvicorn backend.main:app --reload --port 8000 --host 0.0.0.0
   ```
   
   **Frontend (Terminal 2):**
   ```bash
   cd ./frontend
   npm run dev
   ```

6. **Open your browser to** `http://localhost:5173`

> **Note**: In development, the database initialization is a separate step. In Docker, it happens automatically at container startup.

## 📦 Dependencies
---

### Core Technologies
- **PyTorch** - For the recommender system

### Web Application Stack
- **FastAPI** - Modern, fast web framework for APIs
- **React** - Component-based frontend framework

## 👥 Author

- **Timothé Watteau** - *timothe.wt@gmail.com*

## 📄 License
---

This project is under license Apache 2.0.
