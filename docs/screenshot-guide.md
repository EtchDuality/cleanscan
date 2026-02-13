# CleanScan - App Store Screenshot Guide

Complete guide to creating the required 5 screenshots for Apple App Store submission.

---

## Required Screenshots

Apple requires **at least 5 screenshots** for these device sizes:
- **6.7" iPhone** (1290x2796) - iPhone 14 Pro Max, 15 Pro Max ⭐ PRIMARY
- **6.5" iPhone** (1242x2688) - iPhone 11 Pro Max, XS Max
- **5.5" iPhone** (1242x2208) - iPhone 8 Plus (optional, older devices)

**We'll focus on 6.7" iPhone - Apple's current standard.**

---

## Screenshot Strategy

Create 5 screenshots showing CleanScan's core value:

1. **Scan Screen** - "AI-Powered Analysis in Seconds"
2. **Analysis Results** - "Expert Cleaning Guidance"
3. **Community Feed** - "Share & Get Inspired"
4. **Lifestyle Modes** - "Built for Your World"
5. **Product Garage** - "Track & Maintain Everything"

---

## Method 1: Using iOS Simulator (Recommended)

### Step 1: Install Xcode & Simulator

**If you don't have Xcode:**
```bash
# Open Mac App Store
# Search "Xcode"
# Install (takes 30-60 minutes, ~12GB)
```

**If you already have Xcode:**
```bash
# Open Xcode
# Xcode → Settings → Platforms
# Install "iOS 17.2 Simulator" or latest
```

### Step 2: Launch Simulator

```bash
# Option A: From terminal
npx expo start --ios

# Option B: Open Simulator directly
# Open Xcode
# Xcode → Open Developer Tool → Simulator
```

### Step 3: Select Correct Device

In Simulator:
1. **File → Open Simulator → iPhone 15 Pro Max** (6.7" display)
2. Wait for device to boot

### Step 4: Run CleanScan

```bash
# In your project directory
npx expo start

# Press 'i' for iOS Simulator
# Or scan QR code if Simulator is already open
```

### Step 5: Take Screenshots

**For each of the 5 screens below:**

1. Navigate to the screen in the app
2. Press **Cmd + S** (or File → Save Screen)
3. Screenshots save to Desktop as `Simulator Screen Shot - [Device] - [Date].png`
4. Rename to something clear: `screenshot-1-scan.png`

**Screenshot Resolution Check:**
- Right-click screenshot → Get Info
- Should be **1290 x 2796** pixels
- If not, re-check device selection (must be Pro Max)

---

## Screenshot Checklist

### Screenshot 1: Scan Screen
**Caption: "Snap a photo, get instant AI cleaning guidance"**

**What to show:**
- Open the app to the **Scan tab** (home screen)
- Camera interface visible
- Clean, bright background
- Mode indicator showing (e.g., "Home & Personal")

**Steps:**
1. Launch app → Scan tab
2. Point camera at a clean surface or hold up a test object
3. Take screenshot (Cmd + S)

---

### Screenshot 2: Analysis Results
**Caption: "Expert step-by-step instructions with safety warnings"**

**What to show:**
- Completed AI analysis screen
- Cleaning plan visible with steps
- Safety warnings, tools needed, cost estimate
- Professional, detailed guidance

**Steps:**
1. Scan any item (kitchen counter, couch, car seat)
2. Wait for AI analysis to complete
3. Scroll to show the full cleaning plan
4. Take screenshot (Cmd + S)

**Pro Tip:** If you don't have backend API keys set up, you can manually navigate to the analysis screen and it will show mock data - this is fine for screenshots!

---

### Screenshot 3: Community Feed
**Caption: "Share transformations & learn from others"**

**What to show:**
- Community tab with before/after posts
- Multiple posts visible
- Likes/comments counts
- Engaging, social media feel

**Steps:**
1. Navigate to **Community tab**
2. Ensure posts are loaded (if empty, create 1-2 test posts first)
3. Scroll to show multiple posts
4. Take screenshot (Cmd + S)

**If Community is empty:**
- Create 2-3 test posts with before/after images
- Or use the Feed tab showing activity

---

### Screenshot 4: Lifestyle Modes
**Caption: "10+ modes for home, business, and everything in between"**

**What to show:**
- Profile screen with Mode Switcher expanded
- All lifestyle mode options visible
- Clean, organized layout
- Shows versatility of the app

**Steps:**
1. Navigate to **Profile tab**
2. Tap "Lifestyle Mode" collapsible section to expand
3. Ensure all modes are visible (Home, Restaurant, Hotel, Medical, etc.)
4. Take screenshot (Cmd + S)

---

### Screenshot 5: Product Garage
**Caption: "Track items & get automatic maintenance reminders"**

**What to show:**
- Garage tab with saved items
- Visual grid/list of products
- Maintenance status indicators
- Professional organization

**Steps:**
1. Navigate to **Garage tab**
2. If empty, add 3-4 sample items first:
   - Scan items → Save to Garage
   - Or manually add via "+ Add Item"
3. Show the organized garage view
4. Take screenshot (Cmd + S)

---

## Method 2: Real iPhone (Alternative)

If you have an iPhone 14 Pro Max or 15 Pro Max:

### Step 1: Build & Install on Device

```bash
# Build development version
npx expo start

# Scan QR code with iPhone Camera app
# Or connect via USB and select device
```

### Step 2: Take Screenshots

1. Navigate to each screen
2. Press **Volume Up + Side Button** simultaneously
3. Screenshot saves to Photos app
4. AirDrop to Mac or email to yourself

### Step 3: Export & Resize

Screenshots from real device might need resizing:
```bash
# Use Preview on Mac:
# Open screenshot → Tools → Adjust Size
# Ensure dimensions: 1290 x 2796 pixels
# Save as PNG
```

---

## Method 3: Design Tool (Most Professional)

For **best-looking** App Store screenshots with text overlays and branding:

### Use Figma, Sketch, or Photoshop

1. **Take raw screenshots** using Method 1 or 2
2. **Import into design tool**
3. **Add overlays:**
   - Feature title at top ("AI-Powered Analysis")
   - Brief description at bottom
   - Subtle gradient background
   - CleanScan branding
4. **Export as PNG** at 1290x2796

**Free Templates:**
- Search "App Store Screenshot Template" on Figma Community
- Use Apple's official Device Frames: https://developer.apple.com/design/resources/

---

## Organizing Your Screenshots

Create a folder structure:
```
screenshots/
├── 6.7-inch/
│   ├── 1-scan-screen.png
│   ├── 2-analysis-results.png
│   ├── 3-community-feed.png
│   ├── 4-lifestyle-modes.png
│   └── 5-product-garage.png
├── 6.5-inch/  (same 5 screenshots)
└── 5.5-inch/  (optional)
```

---

## Quality Checklist

Before uploading to App Store Connect:

- [ ] Resolution exactly 1290 x 2796 (for 6.7")
- [ ] File format: PNG or JPEG
- [ ] File size: Under 5MB each
- [ ] No status bar showing time/battery (or consistent across all)
- [ ] Bright, clear, professional looking
- [ ] Shows real app interface (not mockups)
- [ ] No references to Android or other platforms
- [ ] Text is readable (not too small)

---

## Uploading to App Store Connect

1. Log in to https://appstoreconnect.apple.com
2. Go to your CleanScan app
3. Navigate to "App Store" → "Screenshots and Previews"
4. Select **6.7" Display**
5. Drag and drop all 5 screenshots in order
6. Repeat for 6.5" Display (same screenshots work)
7. Add captions under each screenshot (optional but recommended)

**Caption Examples:**
- "Scan any item with your camera"
- "Get professional cleaning guidance instantly"
- "Share before/after transformations"
- "Choose your lifestyle mode"
- "Track maintenance schedules automatically"

---

## Pro Tips

**1. Remove Status Bar (Optional)**
```bash
# In app.json, ensure:
"expo": {
  "ios": {
    "statusBarHidden": true  // Hides status bar in screenshots
  }
}
```

**2. Light vs Dark Mode**
- CleanScan uses light mode (as per design)
- Ensure Simulator is in light mode: Settings → Display → Light

**3. Consistent Data**
- Use the same test data across all screenshots
- Shows professionalism and polish

**4. Text Overlays**
- Add text overlays in a design tool for higher conversion
- Use CleanScan's brand colors (#6366F1)

**5. First Screenshot Matters Most**
- Make Screenshot 1 (Scan) the most compelling
- 60% of users decide within 3 seconds based on first screenshot

---

## Troubleshooting

**"Simulator screenshot is wrong size"**
- Solution: Verify device is iPhone 15 Pro Max (not regular 15)
- Check: File → Open Simulator → iPhone 15 Pro Max

**"App doesn't load in Simulator"**
- Solution: `npx expo start --clear`
- Or: Close Simulator, restart Xcode

**"Screenshots look blurry on Mac"**
- Solution: Normal! Retina displays show full resolution
- Verify dimensions in Get Info (should be 1290x2796)

**"Can't take screenshot (Cmd+S doesn't work)"**
- Solution: Ensure Simulator window is focused (click on it)
- Alternative: Edit → Copy Screen → Paste into Preview → Save

---

## Next Steps

After creating screenshots:

1. ✅ Save all 5 screenshots in organized folder
2. ✅ Verify dimensions and quality
3. ✅ Upload to App Store Connect (per device size)
4. ✅ Add captions/descriptions
5. ✅ Preview how they look in App Store listing
6. ✅ Proceed with app submission!

---

## Need Help?

- **Apple's Official Guide:** https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications/
- **Design Resources:** https://developer.apple.com/design/resources/
- **Contact:** support@cleanscan.app

**You're ready to create professional App Store screenshots! 🎉**
