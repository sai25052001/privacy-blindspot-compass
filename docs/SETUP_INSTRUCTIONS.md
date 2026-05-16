# 🚀 Quick Setup Instructions

## Get Privacy Blindspot Compass Running in 10 Minutes

---

## Prerequisites

Before starting, ensure you have:
- **Node.js 18+** installed ([Download](https://nodejs.org/))
- **PostgreSQL 14+** installed ([Download](https://www.postgresql.org/download/))
- **Git** installed
- A code editor (VS Code recommended)

---

## Step 1: Install PostgreSQL (if not installed)

### Windows:
1. Download PostgreSQL installer from postgresql.org
2. Run installer, use default settings
3. Remember the password you set for 'postgres' user
4. PostgreSQL will run on port 5432 by default

### Mac:
```bash
brew install postgresql@14
brew services start postgresql@14
```

### Linux:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

---

## Step 2: Create Database

Open terminal/command prompt:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database (in psql prompt)
CREATE DATABASE privacy_compass;

# Exit psql
\q
```

---

## Step 3: Setup Backend

```bash
# Navigate to backend directory
cd privacy-blindspot-compass/backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

**Edit `.env` file** with your database credentials:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=privacy_compass
DB_USER=postgres
DB_PASSWORD=your_postgres_password
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

**Seed the database:**
```bash
npm run seed
```

You should see:
```
✅ Database tables created
✅ Created 15 enforcement cases
✅ Created 15 violations with risk scores
```

**Start backend server:**
```bash
npm run dev
```

Backend should be running on `http://localhost:5000`

---

## Step 4: Setup Frontend

Open a **NEW terminal window**:

```bash
# Navigate to frontend directory
cd privacy-blindspot-compass/frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend should be running on `http://localhost:5173`

---

## Step 5: Access the Application

Open your browser and go to:
```
http://localhost:5173
```

You should see the Privacy Blindspot Compass dashboard! 🎉

---

## Troubleshooting

### Backend won't start

**Error: "Unable to connect to database"**
- Check PostgreSQL is running: `pg_isready`
- Verify credentials in `.env` file
- Ensure database exists: `psql -U postgres -l`

**Error: "Port 5000 already in use"**
- Change PORT in `.env` to 5001 or another port
- Update VITE_API_URL in frontend if needed

### Frontend won't start

**Error: "npm not found"**
- Install Node.js from nodejs.org
- Restart terminal after installation

**Error: "Port 5173 already in use"**
- Kill the process using that port
- Or change port in `vite.config.js`

### Database seeding fails

**Error: "relation does not exist"**
- Drop and recreate database:
```bash
psql -U postgres
DROP DATABASE privacy_compass;
CREATE DATABASE privacy_compass;
\q
npm run seed
```

### Can't see data in frontend

- Check backend is running (http://localhost:5000/health)
- Check browser console for errors (F12)
- Verify CORS settings in backend `.env`

---

## Quick Commands Reference

### Backend:
```bash
npm run dev          # Start development server
npm run seed         # Seed database with sample data
npm start            # Start production server
```

### Frontend:
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

### Database:
```bash
psql -U postgres                    # Connect to PostgreSQL
\l                                  # List databases
\c privacy_compass                  # Connect to database
\dt                                 # List tables
SELECT COUNT(*) FROM violations;   # Check data
```

---

## Testing the Application

### 1. Check Backend Health
```bash
curl http://localhost:5000/health
```

Should return:
```json
{
  "status": "healthy",
  "timestamp": "2024-05-09T...",
  "service": "Privacy Blindspot Compass API"
}
```

### 2. Check Violations API
```bash
curl http://localhost:5000/api/violations/stats
```

Should return statistics about violations.

### 3. Check Frontend
- Navigate to http://localhost:5173
- You should see dashboard with charts
- Click "Violations" tab - should show 15 violations
- Click "Enforcement" tab - should show 15 cases

---

## Default Data Loaded

After seeding, you'll have:
- **15 Privacy Violations** across different categories
- **15 Real Enforcement Cases** from global regulators
- **Risk scores** calculated for all violations
- **Potential fines** estimated based on enforcement data

---

## Next Steps

1. ✅ Explore the dashboard
2. ✅ Check violation details
3. ✅ Review enforcement cases
4. ✅ Test filtering and search
5. ✅ Update violation statuses
6. ✅ Practice your demo!

---

## For Hackathon Demo

### Before Presenting:

1. **Start both servers** (backend and frontend)
2. **Test navigation** - click through all pages
3. **Prepare backup** - take screenshots in case of issues
4. **Check internet** - if demo requires it
5. **Close unnecessary tabs** - clean browser view

### During Demo:

1. Start with dashboard overview
2. Show violation management
3. Demonstrate enforcement intelligence
4. Highlight AI risk scoring
5. Show real-time updates

---

## Need Help?

If you encounter issues:
1. Check error messages carefully
2. Verify all prerequisites are installed
3. Ensure PostgreSQL is running
4. Check `.env` configuration
5. Look at terminal logs for errors

---

## Production Deployment (Optional)

See `DEPLOYMENT.md` for instructions on deploying to:
- Backend: Render, Railway, or Heroku
- Frontend: Vercel, Netlify, or GitHub Pages
- Database: Render PostgreSQL, AWS RDS, or Supabase

---

**You're all set! Good luck with your hackathon! 🚀**