# 🚀 Installation Steps - Start Here!

## You need to install Node.js and PostgreSQL first!

I noticed you don't have Node.js installed yet. Here's what you need to do:

---

## Step 1: Install Node.js (Required)

### Download & Install:
1. Go to: **https://nodejs.org/**
2. Download the **LTS version** (Long Term Support) - currently v20.x
3. Run the installer
4. **Important:** Check the box that says "Automatically install necessary tools"
5. Click "Next" through all steps
6. Restart your computer after installation

### Verify Installation:
Open a new terminal and run:
```bash
node --version
npm --version
```

You should see version numbers like:
```
v20.11.0
10.2.4
```

---

## Step 2: Install PostgreSQL (Required)

### Download & Install:
1. Go to: **https://www.postgresql.org/download/windows/**
2. Download the installer
3. Run the installer
4. **Important Settings:**
   - Port: 5432 (default)
   - Password: Choose a password and **REMEMBER IT!**
   - Locale: Default
5. Install Stack Builder when prompted (optional)

### Verify Installation:
```bash
psql --version
```

Should show: `psql (PostgreSQL) 14.x` or higher

---

## Step 3: Create Database

Open Command Prompt or PowerShell and run:

```bash
# Connect to PostgreSQL (enter your password when prompted)
psql -U postgres

# In the psql prompt, create database:
CREATE DATABASE privacy_compass;

# Exit psql
\q
```

---

## Step 4: Setup Backend

```bash
# Navigate to backend folder
cd C:/Users/SumitKumar/Desktop/privacy-blindspot-compass/backend

# Install dependencies (this will take 2-3 minutes)
npm install

# Create .env file
copy .env.example .env
```

**Edit the .env file** (use Notepad):
- Open: `C:/Users/SumitKumar/Desktop/privacy-blindspot-compass/backend/.env`
- Change `DB_PASSWORD=your_password_here` to your actual PostgreSQL password
- Save and close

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

**Start backend:**
```bash
npm run dev
```

Backend will run on http://localhost:5000

---

## Step 5: Setup Frontend

**Open a NEW terminal window** (keep backend running):

```bash
# Navigate to frontend folder
cd C:/Users/SumitKumar/Desktop/privacy-blindspot-compass/frontend

# Install dependencies (this will take 2-3 minutes)
npm install

# Start frontend
npm run dev
```

Frontend will run on http://localhost:5173

---

## Step 6: Open the Application

Open your browser and go to:
```
http://localhost:5173
```

You should see the Privacy Blindspot Compass dashboard! 🎉

---

## Quick Troubleshooting

### If Node.js installation fails:
- Make sure you downloaded from official nodejs.org
- Run installer as Administrator
- Restart computer after installation

### If PostgreSQL installation fails:
- Download from official postgresql.org
- Run installer as Administrator
- Make sure port 5432 is not in use

### If npm install fails:
- Make sure you're in the correct directory
- Try running as Administrator
- Delete `node_modules` folder and try again

### If database connection fails:
- Check PostgreSQL is running (search "Services" in Windows)
- Verify password in .env file
- Make sure database was created

---

## Alternative: Use SQLite (Simpler, No PostgreSQL needed)

If PostgreSQL is too complex, I can modify the project to use SQLite instead, which requires no separate installation. Let me know if you want this option!

---

## Need Help?

If you get stuck at any step, let me know:
1. Which step you're on
2. What error message you see
3. Screenshot if possible

I'll help you fix it! 🚀