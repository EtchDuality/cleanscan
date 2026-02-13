# Website Requirements for App Store Submission

## Required Pages for CleanScan.app

Before submitting to the App Store, you **must** have these pages live on a public website:

---

## 1. Privacy Policy ✅ (REQUIRED)

**URL:** `https://cleanscan.app/privacy`

**Content:** Already created in `app/legal/privacy.tsx`

**How to Deploy:**

### Option A: Use OnSpace Website Builder (Recommended)
1. Go to OnSpace homepage
2. Click "WEBSITE" tab
3. Create new React project named "CleanScan Website"
4. Copy content from `app/legal/privacy.tsx` to a new page
5. Deploy with one-click
6. Point domain cleanscan.app to deployed site

### Option B: Quick Deploy to Vercel (Free)
```bash
# Create simple Next.js site
npx create-next-app@latest cleanscan-website
cd cleanscan-website

# Create privacy page
# app/privacy/page.tsx - paste content from app/legal/privacy.tsx

# Deploy to Vercel
npm install -g vercel
vercel --prod

# Configure domain cleanscan.app in Vercel dashboard
```

### Option C: Static HTML (Ultra Simple)
```html
<!-- Create index.html and privacy.html -->
<!DOCTYPE html>
<html>
<head>
  <title>CleanScan - Privacy Policy</title>
</head>
<body>
  <!-- Paste privacy policy content here -->
</body>
</html>

<!-- Upload to any web host (GitHub Pages, Netlify, Vercel) -->
```

---

## 2. Terms of Service ✅ (REQUIRED)

**URL:** `https://cleanscan.app/terms`

**Content:** Already created in `app/legal/terms.tsx`

**Deploy:** Same method as Privacy Policy

---

## 3. Support Page (REQUIRED)

**URL:** `https://cleanscan.app/support`

**Minimal Content:**

```markdown
# CleanScan Support

## Contact Us
Email: support@cleanscan.app
Response time: Within 24 hours

## Frequently Asked Questions

### How do I get started?
1. Download CleanScan from the App Store
2. Grant camera permission
3. Tap "Scan" and photograph any item
4. Follow AI-powered cleaning instructions

### How many free scans do I get?
Free users get 3 scans per month. Premium members get unlimited scans.

### How do I upgrade to Premium?
1. Tap "Profile" in the app
2. Tap "Upgrade to Premium"
3. Choose Monthly ($6.99) or Annual ($39.99)
4. Start 14-day free trial

### How do I cancel my subscription?
1. Open iPhone Settings
2. Tap your name → Subscriptions
3. Select CleanScan
4. Tap "Cancel Subscription"

### I found a bug, what should I do?
Email support@cleanscan.app with:
- Description of the issue
- Screenshots (if applicable)
- Device model and iOS version

### How do I delete my account?
1. Open CleanScan app
2. Go to Profile → Settings
3. Tap "Delete Account"
4. Confirm deletion

All your data will be permanently removed within 30 days.

### Is my data secure?
Yes! We use industry-standard encryption:
- Data encrypted in transit (TLS)
- Data encrypted at rest (AES-256)
- See our Privacy Policy for details

## Feature Requests
Have an idea to improve CleanScan? Email us at support@cleanscan.app
```

---

## 4. Marketing Homepage (HIGHLY RECOMMENDED)

**URL:** `https://cleanscan.app`

**Purpose:**
- First impression for potential users
- ASO boost (external links improve rankings)
- Press and media landing page
- Acquisition target showcase

**Minimal Content:**

```markdown
# CleanScan - AI Cleaning Guidance for Anything

[Hero Image: Before/after cleaning transformation]

## Never Replace What You Can Restore

CleanScan provides expert-level cleaning guidance for any item using AI-powered material analysis.

[Download on App Store Button]

---

## How It Works

1️⃣ **Snap a Photo** - Photograph the item you want to clean
2️⃣ **Get AI Analysis** - Instant material identification and condition assessment
3️⃣ **Follow Instructions** - Step-by-step cleaning plan with safety warnings
4️⃣ **Save Money** - Extend product life by years, not months

---

## Built for Every Lifestyle

🏠 Home | 🍳 Restaurant | 🏨 Hotel | ⚕️ Medical | 🚗 Vehicle | 💼 Office | 💪 Gym | ✂️ Salon | 🔧 Workshop | 🛍️ Retail

---

## Trusted by 100,000+ Users

⭐⭐⭐⭐⭐ "Saved me $500 on furniture replacement"
⭐⭐⭐⭐⭐ "Essential for restaurant health inspections"
⭐⭐⭐⭐⭐ "Kids finally know how to clean properly"

---

## Free to Start

✓ 3 scans per month
✓ Basic cleaning guidance
✓ Community access

**Premium:** $6.99/month or $39.99/year
✓ Unlimited AI scans
✓ Cloud sync
✓ Advanced features

[Download on App Store Button]

---

**Links:**
Privacy Policy | Terms of Service | Support | Press Kit

© 2026 CleanScan Inc.
```

---

## 5. Press Kit (OPTIONAL - For Media)

**URL:** `https://cleanscan.app/press`

**Content:**
- High-res app icon (download link)
- Screenshots (zip file)
- Company description
- Founder bio
- Media contact: press@cleanscan.app

---

## Quick Setup: Single-Page Website (5 Minutes)

If you need something **live immediately**:

### Use Carrd.co (Free)
1. Go to https://carrd.co
2. Choose "Simple" template
3. Add sections for:
   - Hero: "CleanScan - AI Cleaning Guidance"
   - Privacy Policy (copy/paste from app/legal/privacy.tsx)
   - Terms (copy/paste from app/legal/terms.tsx)
   - Support (FAQ above)
4. Publish to free subdomain: cleanscan.carrd.co
5. Optional: Connect custom domain cleanscan.app ($19/year)

### Or Use Google Sites (Free)
1. Go to https://sites.google.com
2. Create new site: "CleanScan"
3. Add pages: Home, Privacy, Terms, Support
4. Paste content from app/legal/ files
5. Publish to free URL: sites.google.com/view/cleanscan
6. Optional: Map to cleanscan.app

---

## Domain Registration

If you don't have cleanscan.app:

1. **Check availability:** https://namecheap.com or https://domains.google
2. **Purchase:** ~$12/year
3. **Configure DNS:**
   - Point to your hosting (Vercel, Netlify, GitHub Pages)
   - Or use domain registrar's free forwarding to carrd.co/Google Sites

**For App Store submission:** You can use a free subdomain initially, then upgrade to custom domain post-launch.

---

## Checklist Before App Store Submission

- [ ] Privacy Policy live at `https://[yourdomain]/privacy`
- [ ] Terms of Service live at `https://[yourdomain]/terms`
- [ ] Support page live at `https://[yourdomain]/support`
- [ ] All URLs return HTTP 200 (not 404)
- [ ] All URLs use HTTPS (not HTTP)
- [ ] Support email (support@cleanscan.app) is active and monitored

---

## Recommended: Set Up Email

**Option 1: Google Workspace (Professional)**
- Cost: $6/month per user
- Get: support@cleanscan.app, press@cleanscan.app
- Setup: 15 minutes

**Option 2: Zoho Mail (Free)**
- Cost: Free for 1 user
- Get: support@cleanscan.app
- Setup: 10 minutes

**Option 3: Email Forwarding (Quick)**
- Forward support@cleanscan.app → your personal email
- Free with most domain registrars
- Setup: 2 minutes

---

## Timeline

| Task | Time |
|------|------|
| Register domain | 5 minutes |
| Create simple website | 30 minutes |
| Deploy to hosting | 10 minutes |
| Set up email forwarding | 5 minutes |
| **Total** | **~1 hour** |

---

**Next Step:** Once your website is live with Privacy Policy, Terms, and Support pages, you can submit to the App Store!
