# CleanScan Website

This is a simple static website for CleanScan's legal pages and support information, required for Apple App Store submission.

## 🚀 Quick Start: One-Click Deploy

**FASTEST METHOD (30 seconds):**

1. Go to **[app.netlify.com/drop](https://app.netlify.com/drop)**
2. Drag this entire `website` folder into browser
3. Done! Copy your URLs and paste into App Store Connect

**For detailed instructions, see [DEPLOY.md](DEPLOY.md)**

---

## Pages Included

- **index.html** - Homepage with app overview
- **privacy.html** - Privacy Policy (required by Apple)
- **terms.html** - Terms of Service (required by Apple)
- **support.html** - Help & Support page (required by Apple)
- **styles.css** - Shared stylesheet
- **vercel.json** - Vercel deployment config
- **netlify.toml** - Netlify deployment config

## Apple App Store Requirements

Apple requires these URLs to be publicly accessible:
- Privacy Policy: `https://yourdomain.com/privacy.html`
- Terms of Service: `https://yourdomain.com/terms.html`
- Support URL: `https://yourdomain.com/support.html`

## Deployment Options

### Option 1: Vercel (Recommended)

1. Create account at https://vercel.com
2. Click "New Project"
3. Upload this `website` folder or connect to GitHub
4. Deploy! (Takes ~30 seconds)
5. Get your URL: `https://cleanscan.vercel.app`

**Custom Domain (Optional):**
- Buy `cleanscan.app` from any registrar ($10-15/year)
- In Vercel: Settings → Domains → Add Domain
- Follow DNS setup instructions

### Option 2: Netlify

1. Create account at https://netlify.com
2. Drag & drop the `website` folder
3. Get your URL: `https://cleanscan.netlify.app`

### Option 3: GitHub Pages

1. Create GitHub repository
2. Upload files to repository
3. Enable Pages in Settings
4. Get your URL: `https://yourusername.github.io/cleanscan`

## File Structure

```
website/
├── index.html      # Homepage
├── privacy.html    # Privacy Policy
├── terms.html      # Terms of Service
├── support.html    # Help Center
├── styles.css      # Stylesheet
└── README.md       # This file
```

## Customization

Before deploying, update these placeholders:

**In all HTML files:**
- Company name/address in footer (currently: "123 Innovation Drive, Tech Valley, CA 94000")
- App Store link (currently: placeholder URL)

**In index.html:**
- Add real App Store badge URL when approved

## Testing Locally

To test before deploying:

1. Open any HTML file in your browser
2. Or use Python SimpleHTTPServer:
   ```bash
   cd website
   python3 -m http.server 8000
   # Visit http://localhost:8000
   ```

## Support

Questions? Contact support@cleanscan.app
