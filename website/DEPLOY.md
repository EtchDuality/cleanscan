# 🚀 One-Click Deployment Guide

Your CleanScan website is ready for **instant deployment**. Choose your preferred platform:

---

## ⚡ Fastest: Netlify (Recommended)

### Option 1: Drag & Drop (30 seconds)
1. Go to **[app.netlify.com/drop](https://app.netlify.com/drop)**
2. **Drag the entire `website` folder** into the browser
3. Done! Get your URL: `https://[random-name].netlify.app`

### Option 2: Deploy Button (If using GitHub)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start)

---

## 🔷 Vercel (Also Easy)

### Option 1: GitHub Import
1. Push `website` folder to GitHub
2. Go to **[vercel.com/new](https://vercel.com/new)**
3. Click "Import" next to your repository
4. Click "Deploy"
5. Get URL: `https://[project-name].vercel.app`

### Option 2: CLI (For developers)
```bash
cd website
npx vercel --prod
```

---

## 🎯 Render (Free Alternative)

1. Go to **[render.com](https://render.com)**
2. Click "New Static Site"
3. Connect GitHub or upload files
4. Deploy!

---

## 📋 After Deployment Checklist

Once your site is live, you need to:

### 1. Copy Your URLs
Example if deployed to Netlify as `cleanscan-app.netlify.app`:
- ✅ Privacy Policy: `https://cleanscan-app.netlify.app/privacy.html`
- ✅ Terms of Service: `https://cleanscan-app.netlify.app/terms.html`
- ✅ Support URL: `https://cleanscan-app.netlify.app/support.html`

### 2. Update App Store Connect
1. Log in to **[appstoreconnect.apple.com](https://appstoreconnect.apple.com)**
2. Go to your CleanScan app
3. Navigate to **App Information**
4. Paste your URLs:
   - **Privacy Policy URL:** `https://your-site.netlify.app/privacy.html`
   - **Terms of Use URL:** `https://your-site.netlify.app/terms.html`
   - **Support URL:** `https://your-site.netlify.app/support.html`

### 3. Update App Metadata (Optional)
In `app.json`, update:
```json
{
  "expo": {
    "privacy": "public",
    "description": "AI-powered cleaning guidance",
    "owner": "your-account",
    "slug": "cleanscan",
    "ios": {
      "bundleIdentifier": "com.cleanscan.app"
    }
  }
}
```

---

## 🆓 All Free Options

| Platform | Speed | Custom Domain | SSL | Best For |
|----------|-------|---------------|-----|----------|
| **Netlify** | ⚡⚡⚡ | ✅ Free | ✅ Auto | Easiest |
| **Vercel** | ⚡⚡⚡ | ✅ Free | ✅ Auto | Developers |
| **Render** | ⚡⚡ | ✅ Paid | ✅ Auto | Alternative |
| **GitHub Pages** | ⚡ | ✅ Free | ✅ Auto | GitHub users |

**Recommendation:** Use **Netlify Drag & Drop** - literally 30 seconds, no account needed initially.

---

## 🎁 Custom Domain (Optional)

Want `cleanscan.app` instead of `cleanscan.netlify.app`?

1. Buy domain at **[Namecheap](https://namecheap.com)** ($10-15/year)
2. In Netlify: **Settings → Domain Management → Add Custom Domain**
3. Update DNS records (Netlify shows exact instructions)
4. Wait 5-10 minutes for DNS propagation
5. Done! Your site is now at `https://cleanscan.app`

---

## 🚨 Important: Do This ASAP

Apple **requires** these URLs to be live **before submission**. Deploy your site now, then:

1. ✅ Test all 4 pages load correctly
2. ✅ Copy the URLs
3. ✅ Update App Store Connect
4. ✅ Proceed with app submission

**Your website is ready. Just deploy it!** 🎉
