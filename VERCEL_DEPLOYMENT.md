# 🚀 Vercel Deployment Guide

This guide will help you deploy your Video Calling App to Vercel.

## 📋 Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **Git Repository**: Your code should be in a Git repository (GitHub, GitLab, Bitbucket)
3. **Node.js**: Version 14 or higher
4. **Vercel CLI** (optional): `npm i -g vercel`

## 🎯 Quick Deployment

### **Option 1: Deploy via Vercel Dashboard (Recommended)**

1. **Push to Git Repository**
   ```bash
   git add .
   git commit -m "Prepare for Vercel deployment"
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your Git repository
   - Vercel will automatically detect the project structure

3. **Configure Environment Variables**
   - In your Vercel project dashboard, go to "Settings" → "Environment Variables"
   - Add the following variables:
   ```
   NODE_ENV=production
   REACT_APP_PRODUCTION_URL=https://your-app.vercel.app
   ```

4. **Deploy**
   - Click "Deploy" in the Vercel dashboard
   - Vercel will automatically build and deploy your app

### **Option 2: Deploy via Vercel CLI**

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel
   ```

4. **Follow the prompts**
   - Link to existing project or create new
   - Set environment variables
   - Deploy

## ⚙️ Configuration Files

### **vercel.json**
```json
{
  "version": 2,
  "name": "video-calling-app",
  "builds": [
    {
      "src": "server/index.js",
      "use": "@vercel/node"
    },
    {
      "src": "client/package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "build"
      }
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
      "dest": "client/build/$1"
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

### **Environment Variables**
```bash
# Required for Vercel
NODE_ENV=production
REACT_APP_PRODUCTION_URL=https://your-app.vercel.app

# Optional
VERCEL_URL=https://your-app.vercel.app
VERCEL_ENV=production
```

## 🔧 Build Configuration

### **Root package.json**
```json
{
  "scripts": {
    "vercel-build": "cd client && npm run build"
  },
  "engines": {
    "node": ">=14.0.0"
  }
}
```

### **Client package.json**
```json
{
  "scripts": {
    "build": "react-scripts build"
  },
  "engines": {
    "node": ">=14.0.0"
  }
}
```

## 🌐 Domain Configuration

### **Custom Domain (Optional)**
1. Go to your Vercel project dashboard
2. Navigate to "Settings" → "Domains"
3. Add your custom domain
4. Update environment variables:
   ```
   REACT_APP_PRODUCTION_URL=https://your-custom-domain.com
   ```

## 🔍 Testing Deployment

### **Health Check**
- Visit: `https://your-app.vercel.app/api/health`
- Should return: `{"status":"OK","timestamp":"...","environment":"production","version":"1.0.0"}`

### **Video Call Test**
1. Open your deployed app
2. Create a room with a unique ID
3. Join the room from another device/browser
4. Test video and audio functionality

## 🚨 Important Notes

### **WebRTC Limitations**
- **HTTPS Required**: WebRTC only works over HTTPS in production
- **STUN Servers**: Default Google STUN servers are used
- **TURN Servers**: Consider adding TURN servers for production use

### **Socket.IO Configuration**
- **Transports**: Configured for both WebSocket and polling
- **CORS**: Configured for Vercel domains
- **Upgrade**: Automatic transport upgrade enabled

### **Performance Considerations**
- **Serverless**: Functions have a 30-second timeout
- **Memory**: Limited memory in serverless environment
- **Scaling**: Automatic scaling based on demand

## 🔧 Troubleshooting

### **Common Issues**

1. **Build Failures**
   ```bash
   # Check build logs in Vercel dashboard
   # Ensure all dependencies are in package.json
   # Verify Node.js version compatibility
   ```

2. **Socket.IO Connection Issues**
   ```bash
   # Check CORS configuration
   # Verify environment variables
   # Test with different browsers
   ```

3. **Video/Audio Not Working**
   ```bash
   # Ensure HTTPS is enabled
   # Check browser permissions
   # Test with different devices
   ```

### **Debug Mode**
```bash
# Enable debug logging
NODE_ENV=development
DEBUG=socket.io:*
```

## 📊 Monitoring

### **Vercel Analytics**
- Enable Vercel Analytics in project settings
- Monitor performance and usage
- Track errors and issues

### **Logs**
- View function logs in Vercel dashboard
- Monitor real-time logs during development
- Set up error tracking (Sentry, etc.)

## 🔄 Continuous Deployment

### **Automatic Deployments**
- Push to `main` branch triggers automatic deployment
- Preview deployments for pull requests
- Branch deployments for testing

### **Environment Variables**
- Set different variables for production/preview
- Use Vercel's environment variable management
- Secure sensitive information

## 🎉 Success!

Your Video Calling App is now deployed on Vercel! 

### **Next Steps**
1. Test the deployed application
2. Configure custom domain (optional)
3. Set up monitoring and analytics
4. Share the app with users

### **Support**
- [Vercel Documentation](https://vercel.com/docs)
- [Vercel Community](https://github.com/vercel/vercel/discussions)
- [Socket.IO Documentation](https://socket.io/docs/)

## 📝 Deployment Checklist

- [ ] Code pushed to Git repository
- [ ] Environment variables configured
- [ ] Build successful
- [ ] Health check passing
- [ ] Video call functionality tested
- [ ] Custom domain configured (optional)
- [ ] Monitoring set up (optional)
- [ ] Documentation updated

---

**Happy Deploying! 🚀**
