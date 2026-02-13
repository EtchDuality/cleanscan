# App Store Release Checklist
## CleanScan iOS TestFlight & Production Submission

### 📱 APP INFORMATION

**App Name**: CleanScan  
**Bundle ID**: `com.cleanscan.app` (configured in app.json)  
**Version**: 1.0.0  
**Build Number**: 1  
**Category**: Lifestyle / Utilities  
**Age Rating**: 4+ (No objectionable content)

---

## ✅ TECHNICAL REQUIREMENTS

### Build Configuration
- [x] Production build config added to `app.json`
- [x] Bundle identifier set: `com.cleanscan.app`
- [x] Version number: `1.0.0`
- [x] iOS deployment target: 13.4+
- [x] Expo SDK version: 52.0.0
- [ ] **MISSING**: EAS Build profile created (`eas.json`)
- [ ] **MISSING**: Apple Developer account configured

### Code Signing
- [ ] **REQUIRED**: Apple Developer Program enrollment ($99/year)
- [ ] **REQUIRED**: Distribution certificate created
- [ ] **REQUIRED**: Provisioning profile (App Store Distribution)
- [ ] **REQUIRED**: Push notification certificate (if using notifications)

### Privacy & Permissions
- [x] Camera permission configured (`NSCameraUsageDescription`)
- [x] Photo library permission configured (`NSPhotoLibraryUsageDescription`)
- [ ] **REQUIRED**: Privacy Policy URL (must be live, not placeholder)
- [ ] **REQUIRED**: Terms of Service URL (must be live, not placeholder)

---

## 🎨 VISUAL ASSETS

### App Icon ✅ COMPLETE
- [x] 1024x1024px PNG (no transparency)
- [x] Location: `assets/images/app-icon.png`
- [x] Configured in `app.json`

### Splash Screen ✅ COMPLETE
- [x] 1284x2778px PNG
- [x] Location: `assets/images/splash-screen.png`
- [x] Configured in `app.json`

### App Store Screenshots ❌ MISSING
**Required: 5-10 screenshots (6.7" iPhone 14 Pro Max)**
- [ ] Screenshot 1: Scan screen with camera view
- [ ] Screenshot 2: AI analysis in progress
- [ ] Screenshot 3: Protocol results with safety gates
- [ ] Screenshot 4: GuidedCleaningMode step-by-step
- [ ] Screenshot 5: Community feed (optional)
- [ ] Screenshot 6: Profile/Settings (optional)
- [ ] Screenshot 7: Onboarding flow (optional)
- [ ] Screenshot 8: Subscription paywall (optional)

**Dimensions**: 1290 x 2796 pixels  
**Format**: PNG or JPEG  
**Tool**: iOS Simulator on Mac required

---

## 📝 APP STORE METADATA

### App Store Listing (All Required)
- [ ] **App Name**: "CleanScan" (30 characters max)
- [ ] **Subtitle**: "AI-Powered Cleaning Assistant" (30 characters max)
- [ ] **Description**: 4000 characters max (see template below)
- [ ] **Keywords**: 100 characters comma-separated
- [ ] **Promotional Text**: 170 characters (optional, updatable without review)
- [ ] **Support URL**: Must be live website
- [ ] **Marketing URL**: Optional

### Description Template (Ready to Use)
```
Clean smarter, not harder. CleanScan uses advanced AI to identify any surface and provide expert-level cleaning protocols—tailored to your material, mess type, and safety requirements.

HOW IT WORKS:
1. Scan any surface with your camera
2. AI detects material and contamination type
3. Get step-by-step safety-first cleaning guidance
4. Follow guided mode with timers and checkpoints

KEY FEATURES:
• AI-Powered Detection – Identifies 50+ materials and mess types
• Safety-First Protocols – Chemical compatibility checks and spot test requirements
• Guided Cleaning Mode – One step at a time with built-in timers
• Protocol Library – 50+ professional-grade cleaning protocols
• Multi-Lifestyle Modes – Home, Restaurant, Hotel, Medical, Vehicle, Office, Gym, Salon, Workshop, Retail
• Community Sharing – Share before/after photos and tips
• Pro Subscription – Advanced protocols and commercial-grade guidance

SAFETY COMMITMENT:
Every recommendation includes safety validation, chemical compatibility checks, and material-specific warnings. Low-confidence detections trigger safe fallback protocols automatically.

SUBSCRIPTION DETAILS:
• Free: 5 scans/month + basic protocols
• Pro Monthly: $9.99/month
• Pro Yearly: $59.99/year
• 7-day free trial for new subscribers
• Subscriptions auto-renew unless cancelled 24 hours before period ends
• Manage subscriptions in App Store account settings

Privacy Policy: [MUST BE LIVE URL]
Terms of Service: [MUST BE LIVE URL]

Support: support@cleanscan.app
```

### Keywords (96/100 characters used)
```
cleaning,AI,stain removal,surface care,cleaning tips,home care,professional cleaning,protocols
```

---

## 🔐 COMPLIANCE REQUIREMENTS

### Apple Review Guidelines
- [x] No third-party authentication (using email/password only)
- [x] In-app purchases use StoreKit/RevenueCat (Apple-approved)
- [x] No external payment methods
- [x] Subscription terms clearly disclosed
- [x] Restore purchases functionality implemented
- [x] Privacy policy accessible before login
- [x] Safety disclaimer implemented

### Data Privacy Labels (App Store Connect)
**Data Collected**:
- [x] Email address (for account creation)
- [x] Photos (for AI analysis, not stored permanently)
- [x] Usage data (analytics)

**Data Not Linked to User**:
- Device information
- Performance metrics

**Data Protection**:
- Data encrypted in transit
- User can request deletion
- No data sold to third parties

---

## 🚀 BUILD & DEPLOYMENT STEPS

### Step 1: Create EAS Build Profile
```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo account
eas login

# Initialize EAS configuration
eas build:configure

# Create production build for iOS
eas build --platform ios --profile production
```

### Step 2: TestFlight Beta Testing
```bash
# Submit to TestFlight
eas submit --platform ios --latest

# Add internal testers in App Store Connect
# Distribute build to testers
# Collect feedback for 1-2 weeks
```

### Step 3: App Store Submission
1. Log in to App Store Connect
2. Create new app entry
3. Upload screenshots (1290x2796px, 5-10 images)
4. Fill metadata (name, description, keywords, support URL)
5. Configure pricing (Free with in-app purchases)
6. Set age rating (4+)
7. Add privacy policy URL (must be live)
8. Submit for review

### Step 4: Review Process
- **Timeline**: 1-3 days typical (can be up to 7 days)
- **Common Rejections**:
  - Missing privacy policy URL
  - Broken links in app
  - Subscription not working
  - Crash on launch
- **Response**: Fix and resubmit within 24 hours

---

## 📋 MISSING ASSETS REPORT

### 🔴 CRITICAL (Blocks Submission)
1. **Live Privacy Policy URL** - Current placeholder URL won't pass review
2. **Live Terms of Service URL** - Current placeholder URL won't pass review
3. **App Store Screenshots** - Requires iOS Simulator (Mac only)
4. **Apple Developer Account** - $99/year enrollment required
5. **EAS Build Configuration** - `eas.json` file needed

### 🟡 RECOMMENDED (Improves Approval Odds)
1. **Support Email** - `support@cleanscan.app` should have active inbox
2. **Demo Video** - 15-30 second preview video (optional but helpful)
3. **Marketing Website** - Landing page at `cleanscan.app` domain
4. **Beta Testing Data** - TestFlight feedback from 10+ testers

### 🟢 OPTIONAL (Can Add Later)
1. **Promotional Text** - 170-character App Store banner
2. **iPad Screenshots** - Currently iPhone-only
3. **Localization** - Additional languages (Spanish, French, etc.)
4. **Apple Watch Support** - Companion app

---

## 🎯 IMMEDIATE ACTION ITEMS

### For iOS Developer with Mac (Required)
1. **Deploy Website** (30 minutes)
   - Upload `website/` folder to Netlify/Vercel
   - Obtain live URLs for privacy.html and terms.html
   - Update `app/(tabs)/profile.tsx` with live URLs

2. **Capture Screenshots** (45 minutes)
   - Install Xcode and iOS Simulator
   - Run `npx expo start --ios`
   - Capture 5-8 screenshots at 6.7" (iPhone 14 Pro Max)
   - Save as PNG at 1290x2796px

3. **Enroll in Apple Developer Program** (1-2 days approval)
   - Visit developer.apple.com/programs
   - Pay $99 enrollment fee
   - Wait for approval email

4. **Configure EAS Build** (15 minutes)
   ```bash
   eas build:configure
   # Follow prompts for iOS production profile
   ```

5. **First Production Build** (30-60 minutes compile time)
   ```bash
   eas build --platform ios --profile production
   ```

### For App Store Connect (After Build)
1. Create app entry
2. Upload screenshots
3. Add metadata
4. Submit for review

---

## 📊 POST-SUBMISSION MONITORING

### Week 1: Review Status
- [ ] Check App Store Connect daily for review status
- [ ] Respond to any Apple reviewer questions within 12 hours
- [ ] Fix and resubmit immediately if rejected

### Week 2-4: Beta Testing (if using TestFlight first)
- [ ] Recruit 10-25 beta testers
- [ ] Monitor crash reports
- [ ] Collect feedback on protocol accuracy
- [ ] Fix critical bugs before production release

### Post-Launch (First Month)
- [ ] Monitor app store ratings (target: >4.0 stars)
- [ ] Respond to user reviews within 48 hours
- [ ] Track conversion rate (free → Pro)
- [ ] Monitor protocol selection accuracy via analytics
- [ ] Collect feature requests for v1.1

---

## ✅ FINAL PRE-SUBMISSION CHECKLIST

Before clicking "Submit for Review":
- [ ] App tested on real iPhone device
- [ ] All links work (Privacy, Terms, Support)
- [ ] Subscription purchase flow tested
- [ ] Restore purchases works
- [ ] Camera permissions granted correctly
- [ ] AI analysis returns results successfully
- [ ] No console errors or crashes
- [ ] App icon displays correctly
- [ ] Splash screen displays correctly
- [ ] All screenshots uploaded
- [ ] All metadata filled out
- [ ] Privacy labels configured
- [ ] Age rating set to 4+
- [ ] Support email monitored

---

## 🆘 SUPPORT RESOURCES

**Expo Documentation**: https://docs.expo.dev/  
**EAS Build Guide**: https://docs.expo.dev/build/setup/  
**App Store Connect**: https://appstoreconnect.apple.com/  
**Review Guidelines**: https://developer.apple.com/app-store/review/guidelines/  
**Human Interface Guidelines**: https://developer.apple.com/design/human-interface-guidelines/

**Emergency Contact**: support@cleanscan.app (setup required)
