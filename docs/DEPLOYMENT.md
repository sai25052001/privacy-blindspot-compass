# 🚀 Deployment Guide

## Deploy Privacy Blindspot Compass to Production

This guide covers deploying your application to popular cloud platforms.

---

## 📋 Deployment Overview

**Architecture:**
- **Frontend:** Static React app → Vercel/Netlify
- **Backend:** Node.js API → Render/Railway
- **Database:** PostgreSQL → Render/Supabase/AWS RDS

---

## 🗄️ Database Deployment

### Option 1: Render PostgreSQL (Recommended for Hackathon)

**Pros:** Free tier, easy setup, integrated with backend hosting

1. Go to [render.com](https://render.com)
2. Sign up/Login
3. Click "New +" → "PostgreSQL"
4. Configure:
   - Name: `privacy-compass-db`
   - Database: `privacy_compass`
   - User: `privacy_user`
   - Region: Choose closest to you
   - Plan: Free
5. Click "Create Database"
6. **Save credentials** (you'll need them for backend)

**Get Connection Details:**
- Internal Database URL (for backend on Render)
- External Database URL (for local seeding)

### Option 2: Supabase (Alternative)

1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Get connection string from Settings → Database
4. Use connection pooler for production

### Option 3: AWS RDS (Production)

For serious production deployment:
1. Create RDS PostgreSQL instance
2. Configure security groups
3. Use connection pooling (PgBouncer)

---

## 🔧 Backend Deployment

### Option 1: Render (Recommended)

**Step 1: Prepare Repository**
```bash
# Ensure your code is in a Git repository
cd privacy-blindspot-compass
git init
git add .
git commit -m "Initial commit"

# Push to GitHub
git remote add origin <your-github-repo-url>
git push -u origin main
```

**Step 2: Deploy on Render**

1. Go to [render.com](https://render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name:** `privacy-compass-api`
   - **Root Directory:** `backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free

**Step 3: Add Environment Variables**

In Render dashboard, add:
```
DB_HOST=<from-render-postgres-internal-url>
DB_PORT=5432
DB_NAME=privacy_compass
DB_USER=<from-render-postgres>
DB_PASSWORD=<from-render-postgres>
PORT=5000
NODE_ENV=production
CORS_ORIGIN=<your-frontend-url>
```

**Step 4: Seed Database**

From your local machine:
```bash
# Update backend/.env with EXTERNAL database URL
DB_HOST=<external-host-from-render>
DB_PORT=5432
DB_NAME=privacy_compass
DB_USER=<user>
DB_PASSWORD=<password>

# Run seed
cd backend
npm run seed
```

**Step 5: Deploy**
- Render will auto-deploy
- Get your API URL: `https://privacy-compass-api.onrender.com`

### Option 2: Railway

1. Go to [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub"
3. Select repository
4. Add PostgreSQL service
5. Configure environment variables
6. Deploy

### Option 3: Heroku

```bash
# Install Heroku CLI
heroku login

# Create app
cd backend
heroku create privacy-compass-api

# Add PostgreSQL
heroku addons:create heroku-postgresql:mini

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set CORS_ORIGIN=<frontend-url>

# Deploy
git push heroku main

# Seed database
heroku run npm run seed
```

---

## 🎨 Frontend Deployment

### Option 1: Vercel (Recommended)

**Step 1: Prepare Frontend**

Update `frontend/.env.production`:
```env
VITE_API_URL=https://privacy-compass-api.onrender.com/api
```

Or update `vite.config.js`:
```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  define: {
    'import.meta.env.VITE_API_URL': JSON.stringify(
      process.env.VITE_API_URL || 'http://localhost:5000/api'
    )
  }
})
```

**Step 2: Deploy to Vercel**

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Configure:
   - **Framework Preset:** Vite
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Add Environment Variable:
   - `VITE_API_URL`: `https://privacy-compass-api.onrender.com/api`
6. Click "Deploy"

**Your app will be live at:** `https://privacy-compass.vercel.app`

### Option 2: Netlify

1. Go to [netlify.com](https://netlify.com)
2. Click "Add new site" → "Import from Git"
3. Select repository
4. Configure:
   - **Base directory:** `frontend`
   - **Build command:** `npm run build`
   - **Publish directory:** `frontend/dist`
5. Add environment variables
6. Deploy

### Option 3: GitHub Pages

```bash
cd frontend

# Install gh-pages
npm install --save-dev gh-pages

# Add to package.json
"scripts": {
  "predeploy": "npm run build",
  "deploy": "gh-pages -d dist"
}

# Deploy
npm run deploy
```

---

## 🔄 Update Backend CORS

After deploying frontend, update backend CORS:

**On Render:**
1. Go to your backend service
2. Environment → Edit
3. Update `CORS_ORIGIN` to your Vercel URL
4. Save (will auto-redeploy)

---

## ✅ Post-Deployment Checklist

### 1. Test Backend
```bash
curl https://privacy-compass-api.onrender.com/health
```

Should return:
```json
{
  "status": "healthy",
  "service": "Privacy Blindspot Compass API"
}
```

### 2. Test API Endpoints
```bash
curl https://privacy-compass-api.onrender.com/api/violations/stats
```

### 3. Test Frontend
- Visit your Vercel URL
- Check browser console (F12) for errors
- Test all navigation
- Verify data loads correctly

### 4. Test Full Flow
- Dashboard loads with data
- Violations page shows list
- Enforcement page shows cases
- Filters work
- Status updates work

---

## 🐛 Troubleshooting

### Backend Issues

**"Application Error" on Render:**
- Check logs in Render dashboard
- Verify environment variables
- Ensure database is accessible

**CORS Errors:**
- Update `CORS_ORIGIN` in backend env vars
- Restart backend service

**Database Connection Failed:**
- Check database credentials
- Verify database is running
- Use internal URL for Render-to-Render connections

### Frontend Issues

**"Failed to fetch" errors:**
- Check `VITE_API_URL` is correct
- Verify backend is running
- Check browser console for CORS errors

**Blank page:**
- Check build logs on Vercel
- Verify all dependencies installed
- Check for JavaScript errors in console

**Environment variables not working:**
- Prefix with `VITE_` for Vite
- Redeploy after adding env vars
- Check they're set in deployment platform

---

## 🔒 Security Considerations

### Production Checklist:

- [ ] Use environment variables for secrets
- [ ] Enable HTTPS (automatic on Vercel/Render)
- [ ] Set strong database password
- [ ] Configure CORS properly
- [ ] Add rate limiting (future enhancement)
- [ ] Enable database backups
- [ ] Set up monitoring/alerts
- [ ] Use connection pooling for database

---

## 📊 Monitoring

### Render:
- Built-in logs and metrics
- Set up email alerts for downtime

### Vercel:
- Analytics dashboard
- Real-time logs
- Performance insights

### Database:
- Monitor connection count
- Check query performance
- Set up automated backups

---

## 💰 Cost Estimates

### Free Tier (Perfect for Hackathon):
- **Render PostgreSQL:** Free (1GB storage)
- **Render Web Service:** Free (750 hours/month)
- **Vercel:** Free (unlimited bandwidth)
- **Total:** $0/month

### Production Tier:
- **Render PostgreSQL:** $7/month (10GB)
- **Render Web Service:** $7/month (always on)
- **Vercel Pro:** $20/month (team features)
- **Total:** ~$34/month

---

## 🚀 Quick Deploy Commands

### Full Deployment Script:

```bash
# 1. Deploy Database (Render)
# - Create PostgreSQL on Render dashboard
# - Save credentials

# 2. Deploy Backend
cd backend
# Update .env with production database URL
npm run seed  # Seed production database
git add .
git commit -m "Production ready"
git push origin main
# Deploy on Render dashboard

# 3. Deploy Frontend
cd ../frontend
# Update VITE_API_URL in Vercel dashboard
git push origin main
# Deploy on Vercel dashboard

# 4. Test
curl https://your-api.onrender.com/health
open https://your-app.vercel.app
```

---

## 🔄 Continuous Deployment

Both Render and Vercel support automatic deployments:

1. **Push to GitHub** → Automatic deployment
2. **Pull Request** → Preview deployment
3. **Merge to main** → Production deployment

---

## 📱 Custom Domain (Optional)

### Vercel:
1. Go to Project Settings → Domains
2. Add your domain
3. Update DNS records as instructed

### Render:
1. Go to Service Settings → Custom Domain
2. Add domain
3. Update DNS records

---

## 🎯 For Hackathon Demo

**Recommended Setup:**
1. ✅ Deploy database on Render (free)
2. ✅ Deploy backend on Render (free)
3. ✅ Deploy frontend on Vercel (free)
4. ✅ Use provided URLs for demo
5. ✅ Have local backup ready

**Demo URLs:**
- Frontend: `https://privacy-compass.vercel.app`
- Backend: `https://privacy-compass-api.onrender.com`
- Health Check: `https://privacy-compass-api.onrender.com/health`

---

## 📞 Support Resources

- **Render Docs:** https://render.com/docs
- **Vercel Docs:** https://vercel.com/docs
- **PostgreSQL Docs:** https://www.postgresql.org/docs/

---

**Your app is now live! 🎉**

Share your demo URL with judges and enjoy your hackathon success!