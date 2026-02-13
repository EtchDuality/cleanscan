# TestFlight Beta Testing Guide

## Overview

This guide walks through preparing CleanScan for TestFlight beta testing and eventual App Store submission.

---

## Phase 3A: Build Preparation

### 1. Update App Configuration

**File: `app.json`**

Ensure these fields are correctly configured:

```json
{
  "expo": {
    "name": "CleanScan",
    "slug": "cleanscan",
    "version": "2.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/app-icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/images/splash-screen.png",
      "resizeMode": "contain",
      "backgroundColor": "#6366F1"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.cleanscan.app",
      "buildNumber": "1",
      "infoPlist": {
        "NSCameraUsageDescription": "CleanScan needs camera access to scan items for cleaning guidance",
        "NSPhotoLibraryUsageDescription": "CleanScan needs photo library access to save and share before/after photos",
        "NSPhotoLibraryAddUsageDescription": "CleanScan needs permission to save photos to your library"
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/app-icon.png",
        "backgroundColor": "#6366F1"
      },
      "package": "com.cleanscan.app",
      "versionCode": 1,
      "permissions": [
        "android.permission.CAMERA",
        "android.permission.READ_EXTERNAL_STORAGE",
        "android.permission.WRITE_EXTERNAL_STORAGE",
        "android.permission.NOTIFICATIONS"
      ]
    },
    "plugins": [
      "expo-router",
      "expo-camera",
      "expo-image-picker",
      "expo-notifications"
    ]
  }
}
```

### 2. Create Production Build

**iOS (TestFlight):**

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo account
eas login

# Configure EAS Build
eas build:configure

# Create iOS production build
eas build --platform ios --profile production

# Submit to TestFlight
eas submit --platform ios
```

**Android (Internal Testing):**

```bash
# Create Android production build
eas build --platform android --profile production

# Submit to Play Store Internal Testing
eas submit --platform android
```

---

## Phase 3B: TestFlight Configuration

### 1. App Store Connect Setup

1. **Create App Record:**
   - Go to [App Store Connect](https://appstoreconnect.apple.com)
   - Click "My Apps" → "+" → "New App"
   - Platform: iOS
   - Name: CleanScan
   - Primary Language: English (U.S.)
   - Bundle ID: `com.cleanscan.app`
   - SKU: `cleanscan-ios-2026`

2. **App Information:**
   - Category: Lifestyle (Primary), Productivity (Secondary)
   - Age Rating: 4+ (No objectionable content)
   - Privacy Policy URL: `https://cleanscan.app/privacy`
   - Support URL: `https://cleanscan.app/support`

3. **Pricing:**
   - Free with In-App Purchases (when monetization is implemented)

### 2. TestFlight Beta Information

**Beta App Name:** CleanScan Beta

**Beta App Description:**
```
Thank you for testing CleanScan! 🧹✨

CleanScan is your AI-powered cleaning assistant that helps you maintain anything and everything. Get expert cleaning guidance by simply taking a photo.

WHAT TO TEST:
• Camera scanning and AI analysis accuracy
• Garage/product registry functionality
• Community features (posts, likes, comments)
• Mode switching across 10 lifestyle modes
• Notification system
• Overall app performance and stability

KNOWN ISSUES:
• Monetization/subscriptions not yet active
• Some edge cases in AI analysis still being refined

FEEDBACK NEEDED:
• Scan accuracy: Are the AI recommendations helpful?
• UI/UX: Is the interface clear and easy to use?
• Performance: Any crashes, slowness, or bugs?
• Features: What's missing or could be improved?

Please report bugs and feedback to: beta@cleanscan.app

Target Testing Period: 2 weeks
Expected Stable Release: Q1 2026
```

**What to Test (Internal Checklist):**
```
Email to beta testers with specific test scenarios:

CRITICAL FLOWS TO TEST:
□ Onboarding and mode selection
□ Scan 3-5 different items (furniture, appliances, etc.)
□ Save items to garage
□ Create a community post with before/after photos
□ Like and comment on others' posts
□ Switch between lifestyle modes
□ Enable and test maintenance notifications
□ Check chemical compatibility tool
□ Share a post to social media
□ Access Privacy Policy and Terms

STRESS TESTS:
□ Scan 10+ items rapidly
□ Fill garage with 20+ products
□ Create 10+ community posts
□ Test on poor network connection
□ Test with camera permissions denied
□ Test with storage almost full

DEVICE COVERAGE:
□ iPhone SE (small screen)
□ iPhone 14 Pro (standard)
□ iPhone 14 Pro Max (large screen)
□ iPad Pro (tablet)
□ iOS 16, iOS 17, iOS 18 (if possible)
```

### 3. Beta Tester Groups

**Internal Testing (5-10 people):**
- CleanScan team members
- Close friends/family
- Test basic functionality and major bugs

**External Testing (50-100 people):**
- Early adopters from waitlist
- Industry professionals (restaurant, hotel, medical, etc.)
- Power users with diverse use cases

**Feedback Collection:**
```
Create Google Form for structured feedback:

1. Which device and iOS version are you using?
2. How many items did you scan?
3. Were the AI recommendations accurate and helpful? (1-5 scale)
4. Did you encounter any crashes or errors? (Describe)
5. What feature did you use most?
6. What feature is missing that you'd want?
7. How likely are you to recommend CleanScan? (NPS score 1-10)
8. Any other feedback or suggestions?
```

---

## Phase 3C: Performance Optimization

### Pre-Launch Optimization Checklist

**Performance:**
- [ ] Image compression for uploaded photos (max 1MB)
- [ ] Lazy loading for community feed
- [ ] Memoization of expensive computations
- [ ] Optimized re-renders (React.memo, useCallback)
- [ ] Debounced search and input fields

**Error Handling:**
- [ ] Network error handling with retry logic
- [ ] Offline mode detection and messaging
- [ ] Graceful degradation for failed API calls
- [ ] User-friendly error messages (no technical jargon)

**Loading States:**
- [ ] Skeleton screens for all major components
- [ ] Progress indicators for uploads
- [ ] Pull-to-refresh on list screens
- [ ] Optimistic UI updates

**Memory Management:**
- [ ] Cleanup subscriptions and listeners on unmount
- [ ] Image caching and cleanup
- [ ] Clear old scan history (>100 items)

**Analytics Integration:**
- [ ] Track all critical user journeys
- [ ] Monitor crash-free rate
- [ ] Track feature adoption rates
- [ ] Monitor API performance

---

## Phase 3D: Bug Tracking & Triage

### Priority Levels

**P0 - Critical (Fix before launch):**
- App crashes on launch
- Cannot scan items
- Cannot create account/login
- Data loss bugs
- Security vulnerabilities

**P1 - High (Fix in beta):**
- Major feature broken
- Performance issues (>3s load times)
- UI blocking bugs
- Payment/subscription issues

**P2 - Medium (Fix before stable release):**
- Minor UI glitches
- Edge case errors
- Non-critical feature issues

**P3 - Low (Post-launch backlog):**
- Polish and improvements
- Nice-to-have features
- Minor visual inconsistencies

### Bug Report Template

```markdown
**Title:** [Brief description]

**Priority:** P0 / P1 / P2 / P3

**Steps to Reproduce:**
1. 
2. 
3. 

**Expected Behavior:**
[What should happen]

**Actual Behavior:**
[What actually happens]

**Device & OS:**
- Device: iPhone 14 Pro
- iOS Version: 17.2
- App Version: 2.0.0 (Build 1)

**Screenshots/Video:**
[Attach if applicable]

**Workaround:**
[If any]
```

---

## Phase 3E: Beta Testing Timeline

**Week 1: Internal Testing**
- Deploy to 5-10 internal testers
- Focus on critical flows and major bugs
- Daily bug triage and fixes
- Deploy hotfixes as needed

**Week 2: External Beta (Round 1)**
- Deploy to 25-50 external testers
- Collect structured feedback via form
- Monitor analytics for usage patterns
- Fix P0 and P1 bugs

**Week 3: External Beta (Round 2)**
- Deploy to 50-100 external testers
- Test at scale (server load, API limits)
- Finalize UI polish and edge cases
- Prepare App Store assets

**Week 4: Final Preparation**
- Code freeze (only critical fixes)
- Final QA pass on all features
- Prepare release notes
- Submit for App Store Review

---

## Phase 3F: Rollout Strategy

**Soft Launch (Week 1 post-approval):**
- Release to existing beta testers only
- Monitor crash-free rate (target: >99.5%)
- Monitor key metrics (scan success rate, engagement)
- Be ready for quick hotfixes

**Gradual Rollout (Week 2-3):**
- 10% of users → 25% → 50% → 100%
- Watch for spike in support requests
- Monitor server performance and costs
- Adjust based on feedback

**Full Launch (Week 4+):**
- 100% availability on App Store
- Launch marketing campaigns
- Press releases and social media
- Monitor reviews and respond promptly

---

## Success Metrics

### Beta Testing KPIs

**Stability:**
- Crash-free rate: >99%
- App launch time: <2 seconds
- Scan completion rate: >90%

**Engagement:**
- Average scans per user: >3
- Garage items saved: >50% of scans
- Community posts created: >10% of users
- Daily active users: Track retention

**Feedback Quality:**
- NPS Score: >40 (good), >60 (excellent)
- Feature satisfaction: >4/5 average
- Bug reports: <5 critical bugs per 100 users

### App Store Launch KPIs

**First Week:**
- Downloads: 500-1,000
- App Store rating: >4.5 stars
- Reviews: >50 reviews
- Crash-free rate: >99.5%

**First Month:**
- Downloads: 5,000-10,000
- Daily active users: 20-30% of total downloads
- Premium conversions: 2-5% (when enabled)
- Retention (Day 7): >30%

---

## Resources

**Documentation:**
- [Expo EAS Build Docs](https://docs.expo.dev/build/introduction/)
- [TestFlight Guide](https://developer.apple.com/testflight/)
- [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)

**Tools:**
- App Store Connect: https://appstoreconnect.apple.com
- Expo Dashboard: https://expo.dev
- Analytics: Google Analytics, Mixpanel, or Amplitude
- Crash Reporting: Sentry or Firebase Crashlytics

**Support:**
- Beta Testers: beta@cleanscan.app
- General Support: support@cleanscan.app
- Press Inquiries: press@cleanscan.app
