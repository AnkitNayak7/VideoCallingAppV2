# 🔧 Vercel Deployment Fix

## 🚨 Issue: `react-scripts: command not found`

The error occurs because Vercel is not installing the client dependencies properly. Here's how to fix it:

## ✅ Solution 1: Manual Build Before Deployment

### **Step 1: Build Locally**
```bash
# Install all dependencies
npm run install-all

# Build the client
npm run build

# Commit the build files
git add .
git commit -m "Add built client files"
git push origin main
```

### **Step 2: Update .gitignore**
Temporarily allow the build folder to be committed:
```bash
# Comment out this line in .gitignore
# client/build/
```

### **Step 3: Deploy to Vercel**
1. Go to Vercel dashboard
2. Import your repository
3. Deploy

## ✅ Solution 2: Use Vercel CLI with Build Command

### **Step 1: Install Vercel CLI**
```bash
npm i -g vercel
```

### **Step 2: Deploy with Build Command**
```bash
vercel --build-env NODE_ENV=production
```

### **Step 3: Follow Prompts**
- Link to existing project or create new
- Set build command: `npm run vercel-build`
- Set output directory: `client/build`

## ✅ Solution 3: Update Vercel Configuration

### **Step 1: Update vercel.json**
```json
{
  "version": 2,
  "name": "video-calling-app",
  "builds": [
    {
      "src": "server/index.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "server/index.js"
    },
    {
      "src": "/socket.io/(.*)",
      "dest": "server/index.js"
    },
    {
      "src": "/(.*)",
      "dest": "server/index.js"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  },
  "functions": {
    "server/index.js": {
      "maxDuration": 30
    }
  }
}
```

### **Step 2: Update package.json**
```json
{
  "scripts": {
    "vercel-build": "cd client && npm install && npm run build"
  }
}
```

### **Step 3: Deploy**
```bash
git add .
git commit -m "Fix Vercel deployment"
git push origin main
```

## ✅ Solution 4: Use Vercel Dashboard Settings

### **Step 1: Configure Build Settings**
1. Go to your Vercel project dashboard
2. Navigate to "Settings" → "General"
3. Set Build Command: `npm run vercel-build`
4. Set Output Directory: `client/build`
5. Set Install Command: `npm install && cd client && npm install`

### **Step 2: Environment Variables**
Add these environment variables:
```
NODE_ENV=production
REACT_APP_PRODUCTION_URL=https://your-app.vercel.app
```

### **Step 3: Redeploy**
1. Go to "Deployments"
2. Click "Redeploy" on your latest deployment

## 🔍 Troubleshooting

### **Check Build Logs**
1. Go to Vercel dashboard
2. Click on your deployment
3. Check "Build Logs" for specific errors

### **Common Issues**

1. **Dependencies not found**
   ```bash
   # Ensure all dependencies are in package.json
   npm install
   cd client && npm install
   ```

2. **Build directory not found**
   ```bash
   # Build locally first
   npm run build
   # Check if client/build exists
   ls client/build
   ```

3. **Node version issues**
   ```json
   // In package.json
   "engines": {
     "node": ">=14.0.0"
   }
   ```

## 🎯 Recommended Approach

**Use Solution 1 (Manual Build)** for the quickest fix:

1. Build locally: `npm run build`
2. Commit build files
3. Deploy to Vercel
4. Revert .gitignore changes

## 📝 Updated Files

### **vercel.json** (Current)
```json
{
  "version": 2,
  "name": "video-calling-app",
  "builds": [
    {
      "src": "server/index.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "server/index.js"
    },
    {
      "src": "/socket.io/(.*)",
      "dest": "server/index.js"
    },
    {
      "src": "/(.*)",
      "dest": "server/index.js"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  },
  "functions": {
    "server/index.js": {
      "maxDuration": 30
    }
  }
}
```

### **package.json** (Current)
```json
{
  "scripts": {
    "vercel-build": "cd client && npm install && npm run build"
  }
}
```

## 🎉 Success!

After applying one of these solutions, your app should deploy successfully on Vercel!

---

**Try Solution 1 first - it's the most reliable! 🚀**
