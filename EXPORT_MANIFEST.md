# CLEANSCAN - COMPLETE FILE EXPORT MANIFEST

## 📋 INSTRUCTIONS

1. Create empty repository: `npx create-expo-app@latest cleanscan --template blank-typescript`
2. Run `npm install` with all dependencies listed in package.json
3. Copy all files from this manifest into the corresponding paths
4. Update `.env` with your OnSpace Cloud credentials
5. Deploy Edge Function: Upload `supabase/functions/analyze-cleaning/*` to OnSpace Cloud
6. Run: `npx expo start`

---

## 🗂️ FILE TREE (96 FILES TOTAL)

```
cleanscan/
├── .env                                    # Environment variables
├── .gitignore                              # Git ignore rules
├── app.json                                # Expo configuration
├── eas.json                                # EAS Build configuration
├── tsconfig.json                           # TypeScript config
├── babel.config.js                         # Babel config
├── package.json                            # Dependencies
├── PRODUCTION_READY.md                     # Production notes
├── EXPORT_MANIFEST.md                      # This file
│
├── app/                                    # Expo Router screens
│   ├── _layout.tsx                         # Root layout with providers
│   ├── index.tsx                           # Auth router
│   ├── login.tsx                           # Login/signup screen
│   ├── onboarding.tsx                      # 3-screen onboarding
│   ├── legal/
│   │   ├── privacy.tsx                     # Privacy policy
│   │   └── terms.tsx                       # Terms of service
│   └── (tabs)/                             # Tab navigation group
│       ├── _layout.tsx                     # Tab navigator
│       ├── index.tsx                       # Main scan screen
│       ├── garage.tsx                      # Product registry
│       ├── community.tsx                   # Social feed
│       ├── profile.tsx                     # User profile
│       ├── test-mode.tsx                   # E2E test scenarios
│       └── qa.tsx                          # QA dashboard (dev only)
│
├── components/                             # React components
│   ├── index.ts                            # Component barrel exports
│   ├── ErrorBoundary.tsx                   # Legacy error boundary
│   ├── feature/                            # Feature components
│   │   ├── AnalysisResult.tsx              # Protocol display + safety gates
│   │   ├── CameraCapture.tsx               # Camera interface
│   │   ├── LoadingAnalysis.tsx             # Analysis loading state
│   │   ├── GuidedCleaningMode.tsx          # Step-by-step execution
│   │   ├── SaveToGarageModal.tsx           # Save protocol modal
│   │   ├── PaywallModal.tsx                # Pro subscription paywall
│   │   ├── SafetyDisclaimerModal.tsx       # First-launch disclaimer
│   │   ├── UserProfile.tsx                 # Profile display
│   │   └── [12 other feature components]
│   ├── ui/                                 # UI primitives
│   │   ├── Button.tsx                      # Standard button
│   │   └── LoadingSkeleton.tsx             # Loading skeletons
│   └── system/                             # System-level
│       └── AppErrorBoundary.tsx            # Global error handler
│
├── services/                               # Business logic
│   ├── cleaningAnalysis.ts                 # Detection + protocol schema
│   ├── protocolLibrary.ts                  # Protocol retrieval
│   ├── safetyValidator.ts                  # Safety enforcement
│   ├── chemicalSafety.ts                   # Chemical compatibility
│   ├── analytics.ts                        # Event tracking
│   ├── performance.ts                      # Performance monitoring
│   ├── growth.ts                           # Referral tracking
│   ├── haptics.ts                          # Haptic feedback
│   ├── featureFlags.ts                     # Feature flags
│   ├── revenuecat.ts                       # RevenueCat SDK
│   ├── testScenarios.ts                    # E2E test data
│   └── [10 other services]
│
├── hooks/                                  # React hooks
│   ├── useCleaningAnalysis.ts              # Analysis workflow
│   ├── useSafetyValidator.ts               # Safety validation
│   ├── useGuidedMode.ts                    # Guided mode state
│   ├── useSubscription.ts                  # Pro subscription state
│   ├── useOnboarding.ts                    # Onboarding state
│   ├── useOfflineMode.ts                   # Offline support
│   ├── useRetention.ts                     # Retention notifications
│   └── [12 other hooks]
│
├── protocols/                              # Protocol JSON library
│   ├── K001.json                           # Kitchen countertop - general
│   ├── K002.json                           # Kitchen countertop - grease
│   ├── SAFE_001.json                       # Universal safe fallback
│   └── STONE_001.json                      # Natural stone protocol
│
├── constants/                              # Design tokens
│   └── theme.ts                            # Colors, spacing, typography
│
├── template/                               # Auth + backend templates
│   ├── index.ts                            # Template exports
│   ├── auth/                               # Authentication system
│   │   ├── index.ts
│   │   ├── types.ts
│   │   ├── supabase/                       # Real auth implementation
│   │   │   ├── context.tsx
│   │   │   ├── hook.tsx
│   │   │   ├── router.tsx
│   │   │   └── service.ts
│   │   └── mock/                           # Mock auth (unused)
│   │       └── [5 files]
│   ├── core/                               # Backend client
│   │   ├── client.ts                       # Supabase client
│   │   ├── config.ts                       # Environment config
│   │   └── types.ts
│   └── ui/                                 # Alert system
│       ├── context.tsx
│       ├── hook.tsx
│       └── types.ts
│
├── supabase/                               # Backend Edge Functions
│   └── functions/
│       ├── _shared/
│       │   └── cors.ts                     # CORS headers
│       └── analyze-cleaning/
│           └── index.ts                    # Detection Edge Function
│
├── docs/                                   # Documentation
│   ├── app-store-release-checklist.md      # Release checklist
│   ├── protocol-expansion-plan.md          # 50-protocol roadmap
│   ├── testflight-setup.md                 # TestFlight guide
│   └── [10 other docs]
│
├── assets/                                 # Static assets
│   └── images/
│       ├── app-icon.png                    # 1024x1024 app icon
│       └── splash-screen.png               # Splash screen
│
└── website/                                # Static website (legal pages)
    ├── index.html                          # Landing page
    ├── privacy.html                        # Privacy policy
    ├── terms.html                          # Terms of service
    ├── support.html                        # Support contact
    ├── styles.css                          # Shared styles
    ├── DEPLOY.md                           # Deployment guide
    ├── netlify.toml                        # Netlify config
    └── vercel.json                         # Vercel config
```

---

## 🔑 CRITICAL FILES TO COPY

### 1. **app.json** - Expo Configuration
Already provided in context above (contains bundleId, permissions, plugins)

### 2. **eas.json** - Build Configuration
Already provided in context above (contains iOS/Android build settings)

### 3. **app/_layout.tsx** - Root Provider Setup
Already provided in context above (AlertProvider → AuthProvider → SafeAreaProvider → Stack)

### 4. **app/(tabs)/index.tsx** - Main Scan Screen
Already provided in context above (camera, analysis, guided mode)

### 5. **services/cleaningAnalysis.ts** - Core Detection Logic
Already provided in context above (DetectionResponse schema + protocol types)

### 6. **hooks/useCleaningAnalysis.ts** - Analysis Workflow
Already provided in context above (detect → getProtocol → combine)

### 7. **supabase/functions/analyze-cleaning/index.ts** - Edge Function
Already provided in context above (OnSpace AI detection)

### 8. **protocols/*.json** - Protocol Library
See sections below for K001, K002, SAFE_001, STONE_001

---

## 📦 REMAINING FILES

All other files are available in the project context from previous interactions. Use the file tree above to identify which files you need, then copy them from the recent context sections.

**Key files in context:**
- `components/feature/GuidedCleaningMode.tsx`
- `components/feature/AnalysisResult.tsx`
- `components/feature/LoadingAnalysis.tsx`
- `components/ui/LoadingSkeleton.tsx`
- `components/system/AppErrorBoundary.tsx`
- `services/safetyValidator.ts`
- `services/protocolLibrary.ts`
- `services/performance.ts`
- `services/growth.ts`
- `services/haptics.ts`
- `services/featureFlags.ts`
- `hooks/useGuidedMode.ts`
- `hooks/useSafetyValidator.ts`
- `hooks/useSubscription.ts`
- `hooks/useOfflineMode.ts`
- `hooks/useRetention.ts`
- `app/(tabs)/qa.tsx`
- `app/(tabs)/_layout.tsx`
- `constants/theme.ts`
- `PRODUCTION_READY.md`

---

## 🚀 DEPLOYMENT STEPS

1. **Install Dependencies**: `npm install`
2. **Update .env**: Add your OnSpace Cloud credentials
3. **Deploy Edge Function**: Upload to OnSpace Cloud Dashboard → Edge Functions
4. **Test Locally**: `npx expo start`
5. **Build iOS**: `eas build --platform ios --profile production`
6. **Build Android**: `eas build --platform android --profile production`
7. **Submit to App Store**: `eas submit --platform ios`

---

## ✅ VERIFICATION CHECKLIST

- [ ] All 96 files copied
- [ ] Dependencies installed
- [ ] .env configured with OnSpace Cloud credentials
- [ ] Edge Function deployed
- [ ] App runs: `npx expo start`
- [ ] Camera works
- [ ] Analysis returns protocol
- [ ] Guided mode displays steps
- [ ] Pro paywall appears when required
- [ ] QA dashboard accessible in dev mode
- [ ] Error boundary catches crashes

---

## 📞 SUPPORT

If any files are missing or unclear, refer to:
- **Recent File Contents** section in conversation history
- **Historical Summary** for architecture overview
- **PRODUCTION_READY.md** for production checklist

All source code is in the conversation context above. Copy files sequentially following the file tree structure.

