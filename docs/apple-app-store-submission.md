# Apple App Store Submission Guide - CleanScan

## Complete Step-by-Step Guide to Submit CleanScan to Apple App Store

---

## ✅ Pre-Submission Checklist

Before starting, verify you have:

- [x] App Icon (1024x1024) - `assets/images/app-icon.png`
- [x] Splash Screen - `assets/images/splash-screen.png`
- [x] Privacy Policy - Available at `/legal/privacy`
- [x] Terms of Service - Available at `/legal/terms`
- [x] App Store Metadata - `docs/app-store-metadata.md`
- [x] Analytics & Monetization - Implemented
- [x] Error Boundaries - Implemented
- [ ] Apple Developer Account ($99/year)
- [ ] Test on real iOS device
- [ ] Final QA testing

---

## Step 1: Apple Developer Program Enrollment

### 1.1 Create Apple ID (if needed)
1. Go to https://appleid.apple.com
2. Click "Create Your Apple ID"
3. Complete registration with valid email

### 1.2 Enroll in Apple Developer Program
1. Go to https://developer.apple.com/programs/enroll/
2. Click "Start Your Enrollment"
3. Sign in with Apple ID
4. Choose enrollment type:
   - **Individual** (Recommended for solo developers)
   - **Organization** (Requires D-U-N-S number)
5. Complete payment: $99 USD/year
6. Wait 24-48 hours for approval

---

## Step 2: App Store Connect Setup

### 2.1 Create App Record
1. Go to https://appstoreconnect.apple.com
2. Click "My Apps" → "+ New App"
3. Fill in details:

```
Platform: iOS
Name: CleanScan
Primary Language: English (U.S.)
Bundle ID: com.cleanscan.app (create new)
SKU: CLEANSCAN001
User Access: Full Access
```

### 2.2 App Information
Navigate to "App Information" and complete:

**Category:**
- Primary: Lifestyle
- Secondary: Productivity

**Age Rating:**
Click "Edit" and answer questionnaire:
- No violence, sexual content, profanity, etc.
- Result should be: **4+**

**Privacy Policy URL:**
```
https://cleanscan.app/privacy
```
*(Note: You'll need to host this on a live website before submission)*

**License Agreement:**
- Use standard Apple EULA or create custom

### 2.3 Pricing and Availability
1. Navigate to "Pricing and Availability"
2. Select **Free** (app is free with in-app purchases)
3. Choose all countries/regions (or select specific markets)
4. Pre-order: Not applicable for v1.0

---

## Step 3: In-App Purchases Setup

### 3.1 Create Subscription Group
1. Go to "In-App Purchases" → "Manage"
2. Click "+ Create" → "Subscription Group"
3. Name: `CleanScan Premium`
4. Reference Name: `premium_subscription`

### 3.2 Create Monthly Subscription
1. Click "+ Add Subscription"
2. Fill in details:

```
Reference Name: Premium Monthly
Product ID: com.cleanscan.app.premium.monthly
Subscription Duration: 1 Month
Subscription Price: $6.99 USD
Localized Description:
  Display Name: Premium (Monthly)
  Description: Unlimited AI scans, cloud sync, and advanced features
```

### 3.3 Create Annual Subscription
1. Click "+ Add Subscription"
2. Fill in details:

```
Reference Name: Premium Annual
Product ID: com.cleanscan.app.premium.annual
Subscription Duration: 1 Year
Subscription Price: $39.99 USD (auto-calculates to Tier X)
Localized Description:
  Display Name: Premium (Annual)
  Description: Save 52% with annual billing. All Premium features included.
```

### 3.4 Configure Free Trial
For each subscription:
1. Enable "Free Trial"
2. Set duration: **14 days**
3. Introductory Offer: None (trial is sufficient)

---

## Step 4: Build Configuration

### 4.1 Install EAS CLI
```bash
npm install -g eas-cli
```

### 4.2 Login to Expo
```bash
eas login
# Enter your Expo account credentials
```

### 4.3 Configure EAS Build
```bash
eas build:configure
```

This creates `eas.json`. Update it:

```json
{
  "build": {
    "production": {
      "ios": {
        "bundleIdentifier": "com.cleanscan.app",
        "buildConfiguration": "Release",
        "enterpriseProvisioning": "universal"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@email.com",
        "ascAppId": "your-app-store-connect-app-id",
        "appleTeamId": "YOUR_TEAM_ID"
      }
    }
  }
}
```

### 4.4 Create Production Build
```bash
# Build for iOS App Store
eas build --platform ios --profile production

# This will:
# 1. Prompt for Apple ID credentials
# 2. Generate provisioning profiles
# 3. Build the IPA file on Expo servers
# 4. Provide download link when complete (~15-20 minutes)
```

---

## Step 5: Prepare App Store Metadata

### 5.1 Screenshots Required

You need screenshots for these device sizes:
- **6.7" iPhone** (1290x2796): iPhone 14 Pro Max, 15 Pro Max
- **6.5" iPhone** (1242x2688): iPhone 11 Pro Max, XS Max
- **5.5" iPhone** (1242x2208): iPhone 8 Plus, 7 Plus

**How to Create Screenshots:**

**Option 1: Use Simulator**
```bash
# Open iOS Simulator
npx expo start --ios

# In Simulator:
# 1. Hardware → Device → iPhone 15 Pro Max
# 2. Navigate to key screens
# 3. Cmd + S to save screenshot
# 4. Repeat for 5 different screens
```

**Option 2: Use Real Device**
1. Run app on physical iPhone
2. Take screenshots (Volume Up + Side Button)
3. AirDrop to Mac
4. Resize if needed

**Required Screenshots (5 minimum, 10 maximum):**
1. **Scan Screen** - Show camera interface
2. **Analysis Results** - Display cleaning plan
3. **Community Feed** - Show before/after posts
4. **Lifestyle Modes** - Mode switcher interface
5. **Product Garage** - Item tracking screen

**Design Requirements:**
- Use actual app screenshots (no mockups)
- Add text overlays for clarity (use Figma/Canva)
- High contrast, professional quality
- No references to other platforms

### 5.2 App Preview Video (Optional but Recommended)

**Specifications:**
- Length: 15-30 seconds
- Format: .mov or .mp4
- Resolution: 1920x1080 (landscape) or 1080x1920 (portrait)
- File size: <500MB

**Quick Creation:**
```bash
# Record screen on iPhone
# Settings → Control Center → Screen Recording
# Record app walkthrough (30 seconds max)
# Edit in iMovie or QuickTime
```

---

## Step 6: Upload Build to App Store Connect

### 6.1 Submit via EAS (Recommended)
```bash
# After build completes, submit directly
eas submit --platform ios --latest

# Or specify build ID
eas submit --platform ios --id YOUR_BUILD_ID
```

### 6.2 Or Upload Manually via Transporter
1. Download IPA from EAS build
2. Download "Transporter" app from Mac App Store
3. Drag IPA into Transporter
4. Click "Deliver"
5. Wait for upload and processing (~10-30 minutes)

---

## Step 7: Complete App Store Listing

### 7.1 Version Information
Go to "1.0 Prepare for Submission":

**Screenshots:**
1. Upload 5 screenshots per device size
2. Order matters - put best first

**App Preview (Video):**
1. Upload if created
2. Optional but increases conversion

**Promotional Text (170 chars):**
```
AI-powered cleaning guidance for anything! Save money, extend product life, and clean like a pro. Works for home, restaurants, vehicles & more. Try free!
```

**Description:**
Copy from `docs/app-store-metadata.md` (4000 char max)

**Keywords (100 chars):**
```
cleaning,AI,maintenance,stain removal,home care,chemical safety,before after,restaurant cleaning,product care
```

**Support URL:**
```
https://cleanscan.app/support
```
*(Must be live website before submission)*

**Marketing URL (optional):**
```
https://cleanscan.app
```

### 7.2 General App Information

**App Icon:**
- Upload the 1024x1024 PNG from `assets/images/app-icon.png`
- Must NOT have transparency or rounded corners

**Age Rating:**
- Already set to 4+ in Step 2

**Copyright:**
```
2026 CleanScan Inc. (or your name)
```

**Trade Representative Contact Information:**
- Required for apps distributed in South Korea
- Use your contact info

### 7.3 App Review Information

**Contact Information:**
```
First Name: [Your First Name]
Last Name: [Your Last Name]
Phone Number: [Valid phone with country code]
Email: support@cleanscan.app
```

**Demo Account (if needed):**
- Not required for CleanScan (free features work without login)
- If you want reviewers to test Premium:
  ```
  Username: reviewer@cleanscan.app
  Password: ReviewerAccess2026
  ```
  Create this account and give it Premium access

**Notes:**
```
CleanScan is an AI-powered cleaning guidance app. 

To test key features:
1. Grant camera permission when prompted
2. Tap "Scan" tab to take photo of any item
3. View AI-generated cleaning instructions
4. Explore Community tab for user transformations

Free tier: 3 scans/month
Premium features available via 14-day free trial

Backend: OnSpace Cloud (Supabase-compatible)
AI Analysis: OnSpace AI

No special setup required for review.
```

### 7.4 App Privacy

Click "Edit" and fill in Data Collection:

**Contact Info**
- [x] Email Address
  - Used for: Account creation, customer support
  - Linked to user: Yes
  - Used for tracking: No

**User Content**
- [x] Photos or Videos
  - Used for: AI analysis, community sharing (optional)
  - Linked to user: Yes
  - Used for tracking: No
- [x] Other User Content (cleaning history, recipes)
  - Used for: Product registry, saved recipes
  - Linked to user: Yes
  - Used for tracking: No

**Identifiers**
- [x] User ID
  - Used for: Account management
  - Linked to user: Yes
  - Used for tracking: No

**Diagnostics**
- [x] Crash Data
  - Used for: App functionality
  - Linked to user: No
  - Used for tracking: No

**Privacy Policy URL:**
```
https://cleanscan.app/privacy
```

---

## Step 8: Build and Version Selection

### 8.1 Select Build
1. Under "Build" section, click "+ Add Build"
2. Select the uploaded build from Step 6
3. Wait for processing (can take 10-60 minutes)
4. Export Compliance: **No encryption** (or select appropriate)

### 8.2 Version Release
- **Automatic release:** App goes live immediately after approval
- **Manual release:** You control release date
- **Phased release:** Gradual rollout over 7 days (recommended for v1.0)

**Recommendation:** Choose "Phased Release" for controlled launch

---

## Step 9: Submit for Review

### 9.1 Final Checklist
Before clicking "Submit for Review":

- [ ] All metadata completed
- [ ] Screenshots uploaded (all sizes)
- [ ] App icon uploaded
- [ ] Privacy policy URL is live
- [ ] Support URL is live
- [ ] Build selected and processed
- [ ] In-app purchases configured
- [ ] Age rating confirmed (4+)
- [ ] Contact info accurate
- [ ] Review notes clear

### 9.2 Submit
1. Click "Add for Review"
2. Click "Submit to App Review"
3. Confirm submission

**Review Timeline:**
- Average: 24-48 hours
- Can be as fast as 12 hours
- Can take up to 7 days for first submission

---

## Step 10: Post-Submission

### 10.1 Track Status
Check status in App Store Connect:
- **Waiting for Review** - In queue
- **In Review** - Being tested (1-24 hours)
- **Pending Developer Release** - Approved, waiting for you to release
- **Ready for Sale** - Live on App Store!
- **Rejected** - Needs changes (see rejection reason)

### 10.2 If Rejected
Common rejection reasons and fixes:

**2.1 Performance - App Completeness**
- Issue: Crashes or broken features
- Fix: Test thoroughly, fix bugs, resubmit

**4.3 Spam - Repetitive Content**
- Issue: App is too similar to others
- Fix: Emphasize unique AI features in review notes

**5.1.1 Privacy - Data Collection**
- Issue: Missing privacy disclosures
- Fix: Complete privacy section accurately

**Guideline 2.3.1 - Hidden Features**
- Issue: Features not obvious to reviewer
- Fix: Add detailed testing instructions

**To Resubmit:**
1. Fix issues mentioned in rejection
2. Reply to rejection in Resolution Center
3. Submit new build if code changed
4. Resubmit for review

### 10.3 When Approved
1. Celebrate! 🎉
2. Wait for phased release to complete (or manually release)
3. Monitor crash reports and reviews
4. Respond to user reviews within 24-48 hours

---

## Step 11: Launch Checklist

### 11.1 Pre-Launch (Before Going Live)
- [ ] Set up support email forwarding
- [ ] Prepare social media posts
- [ ] Create Product Hunt listing (launch same day)
- [ ] Draft press release
- [ ] Set up Google Analytics / Mixpanel
- [ ] Configure push notification certificates
- [ ] Test in-app purchases in Sandbox

### 11.2 Launch Day
- [ ] Manually release app (if not automatic)
- [ ] Post to Product Hunt
- [ ] Share on social media (Twitter, LinkedIn, Facebook)
- [ ] Email existing waitlist (if any)
- [ ] Post in relevant Reddit communities (r/CleaningTips, r/SideProject)
- [ ] Monitor crash reports
- [ ] Respond to first reviews immediately

### 11.3 Week 1 Post-Launch
- [ ] Request reviews from satisfied users
- [ ] Monitor analytics (DAU, retention, conversion)
- [ ] Fix critical bugs ASAP
- [ ] Gather user feedback
- [ ] Plan version 1.1 features

---

## Troubleshooting Common Issues

### Build Fails
```bash
# Clear cache and retry
eas build:clean --platform ios
eas build --platform ios --profile production --clear-cache
```

### App Store Connect Shows "Invalid Binary"
- Check bundle identifier matches exactly
- Verify version and build numbers increment
- Ensure all required icons are included

### "Missing Compliance" Warning
- If app uses encryption: Fill out export compliance
- If not: Select "No encryption used"

### Screenshots Rejected
- Ensure screenshots show actual app (no mockups)
- Remove any mentions of other platforms
- Use actual device frames or no frames

### Privacy Policy URL Not Working
- Must be HTTPS (not HTTP)
- Must be publicly accessible (not localhost)
- Must contain actual privacy policy text

---

## Quick Build Commands Reference

```bash
# Install dependencies
npm install

# Start local dev server
npx expo start

# Build for iOS App Store
eas build --platform ios --profile production

# Submit to App Store
eas submit --platform ios --latest

# Check build status
eas build:list

# View submission status
eas submit:list
```

---

## Emergency Contacts

**Apple Developer Support:**
- Phone: 1-800-633-2152 (US)
- Email: developer.apple.com/contact

**Expo Support:**
- Discord: https://chat.expo.dev
- Forums: https://forums.expo.dev

**CleanScan Support Email:**
- support@cleanscan.app

---

## Timeline Summary

| Task | Duration |
|------|----------|
| Apple Developer enrollment | 24-48 hours |
| App Store Connect setup | 1 hour |
| Build & upload | 30 minutes |
| Metadata & screenshots | 2-3 hours |
| Review waiting time | 24-48 hours |
| **Total to Live** | **3-5 days** |

---

## Cost Breakdown

| Item | Cost |
|------|------|
| Apple Developer Program | $99/year |
| Domain (cleanscan.app) | $12/year |
| Web hosting (for privacy policy) | $5/month or free (Vercel) |
| **Total First Year** | **~$111-171** |

---

## Next Steps After Approval

1. **Week 1:** Monitor crash reports, respond to reviews
2. **Week 2:** Implement ASO optimization (keywords, screenshots)
3. **Month 1:** Launch referral program, email campaigns
4. **Month 2:** Release version 1.1 with bug fixes and requested features
5. **Month 3:** Apply for App Store featuring (email App Store editorial team)

---

**You're ready to submit CleanScan to the Apple App Store! 🚀**

Need help at any step? Contact support@cleanscan.app or refer to this guide.
