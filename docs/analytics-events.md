# Analytics Events Reference

## Overview

This document lists all analytics events tracked in CleanScan for monitoring user behavior, feature adoption, and app performance.

---

## Event Categories

### 1. Onboarding Events

| Event Name | When Triggered | Properties |
|------------|---------------|------------|
| `onboarding_started` | User opens onboarding screen | - |
| `onboarding_completed` | User completes onboarding | `selectedModes`, `modeCount` |
| `mode_selected` | User selects primary mode | `mode` |

**Usage:**
```typescript
analytics.trackEvent('onboarding_started');
analytics.trackEvent('onboarding_completed', { 
  selectedModes: 'home,restaurant',
  modeCount: 2,
});
analytics.trackEvent('mode_selected', { mode: 'home' });
```

---

### 2. Scanning Events

| Event Name | When Triggered | Properties |
|------------|---------------|------------|
| `scan_initiated` | User starts camera or picks image | `source` (camera/gallery), `mode` |
| `scan_completed` | AI analysis finishes successfully | `mode` |
| `scan_failed` | AI analysis fails | `mode`, `error` (optional) |
| `analysis_viewed` | User views analysis results | `mode` |

**Usage:**
```typescript
analytics.trackEvent('scan_initiated', { source: 'camera', mode: 'home' });
analytics.trackEvent('scan_completed', { mode: 'home' });
analytics.trackEvent('scan_failed', { mode: 'home', error: 'network_error' });
```

---

### 3. Garage/Registry Events

| Event Name | When Triggered | Properties |
|------------|---------------|------------|
| `item_saved_to_garage` | User saves item to garage | `mode`, `itemType` (optional) |
| `garage_viewed` | User opens garage screen | - |
| `maintenance_scheduled` | User enables notifications for item | `itemId` |
| `notification_enabled` | User grants notification permission | - |

**Usage:**
```typescript
analytics.trackEvent('item_saved_to_garage', { mode: 'home', itemType: 'furniture' });
analytics.trackEvent('garage_viewed');
```

---

### 4. Community Events

| Event Name | When Triggered | Properties |
|------------|---------------|------------|
| `community_post_created` | User creates a post | `mode` |
| `community_post_liked` | User likes a post | `postId`, `mode` |
| `community_post_shared` | User shares a post | `postId`, `platform` (twitter/facebook/etc) |
| `community_comment_added` | User comments on a post | `postId` |

**Usage:**
```typescript
analytics.trackEvent('community_post_created', { mode: 'restaurant' });
analytics.trackEvent('community_post_liked', { postId: '123', mode: 'home' });
analytics.trackEvent('community_post_shared', { postId: '123', platform: 'instagram' });
```

---

### 5. Monetization Events

| Event Name | When Triggered | Properties |
|------------|---------------|------------|
| `paywall_viewed` | Paywall modal shown | `feature` (what triggered it) |
| `subscription_started` | User subscribes to Premium | `tier`, `billingPeriod` |
| `free_trial_started` | User starts free trial | `tier` |
| `upgrade_clicked` | User clicks upgrade button | `from`, `to` |

**Usage:**
```typescript
analytics.trackEvent('paywall_viewed', { feature: 'unlimited_scans' });
analytics.trackEvent('subscription_started', { tier: 'premium', billingPeriod: 'yearly' });
analytics.trackEvent('free_trial_started', { tier: 'premium' });
```

---

### 6. Engagement Events

| Event Name | When Triggered | Properties |
|------------|---------------|------------|
| `recipe_saved` | User saves cleaning recipe | `mode` |
| `chemical_checker_used` | User checks chemical compatibility | - |
| `social_share_attempted` | User tries to share (before/after) | `platform` |
| `mode_switched` | User switches lifestyle mode | `from`, `to` |

**Usage:**
```typescript
analytics.trackEvent('recipe_saved', { mode: 'home' });
analytics.trackEvent('chemical_checker_used');
analytics.trackEvent('social_share_attempted', { platform: 'instagram' });
analytics.trackEvent('mode_switched', { from: 'home', to: 'restaurant' });
```

---

### 7. Retention Events

| Event Name | When Triggered | Properties |
|------------|---------------|------------|
| `app_opened` | App launches | `screen` (optional) |
| `daily_active` | User active on a given day | - |
| `weekly_active` | User active in a given week | - |

**Usage:**
```typescript
analytics.trackEvent('app_opened', { screen: 'scan' });
analytics.trackEvent('daily_active');
```

---

## Screen Tracking

Track when users navigate to major screens:

```typescript
analytics.trackScreen('Scan', { mode: 'home' });
analytics.trackScreen('Community', { mode: 'restaurant', sortBy: 'popular' });
analytics.trackScreen('Profile');
analytics.trackScreen('Garage');
analytics.trackScreen('History');
```

**Major Screens:**
- `Scan`
- `Community`
- `Garage`
- `History`
- `Profile`
- `Onboarding`

---

## User Identification

Identify users after login/signup:

```typescript
analytics.identifyUser({
  userId: 'user123',
  email: 'user@example.com',
  primaryMode: 'home',
  isPremium: false,
  createdAt: new Date(),
});
```

---

## Error Tracking

Track errors and crashes:

```typescript
analytics.trackError(new Error('Failed to load community feed'), {
  screen: 'Community',
  action: 'loadFeed',
});
```

---

## Timing Tracking

Track how long operations take:

```typescript
analytics.trackTiming('scan', 'analysis_duration', 2300); // 2.3 seconds
analytics.trackTiming('community', 'post_creation', 1500); // 1.5 seconds
```

---

## Funnel Tracking

Track conversion funnels:

```typescript
analytics.trackFunnelStep('scan_to_save', 1, 'scan_initiated');
analytics.trackFunnelStep('scan_to_save', 2, 'analysis_viewed');
analytics.trackFunnelStep('scan_to_save', 3, 'save_modal_opened');
analytics.trackFunnelStep('scan_to_save', 4, 'item_saved');
```

**Common Funnels:**
- `scan_to_save`: Scan → Analysis → Save
- `scan_to_community`: Scan → Analysis → Create Post
- `onboarding_to_scan`: Onboarding → First Scan
- `free_to_premium`: Paywall Viewed → Trial Started → Subscription

---

## Revenue Tracking

Track subscription revenue (when monetization is implemented):

```typescript
analytics.trackRevenue(6.99, 'USD', 'premium_monthly');
analytics.trackRevenue(49.99, 'USD', 'premium_yearly');
```

---

## Best Practices

### 1. Track User Journeys
Always track the full user journey, not just endpoints:
```typescript
// ❌ Bad - only track endpoint
analytics.trackEvent('item_saved_to_garage');

// ✅ Good - track full journey
analytics.trackEvent('scan_initiated');
analytics.trackEvent('scan_completed');
analytics.trackEvent('analysis_viewed');
analytics.trackEvent('save_modal_opened');
analytics.trackEvent('item_saved_to_garage');
```

### 2. Add Relevant Context
Include properties that help you understand behavior:
```typescript
// ❌ Bad - no context
analytics.trackEvent('scan_completed');

// ✅ Good - with context
analytics.trackEvent('scan_completed', {
  mode: 'home',
  itemType: 'furniture',
  analysisTime: 2.3,
});
```

### 3. Be Consistent
Use the same property names across events:
```typescript
// ✅ Always use 'mode', not 'lifestyleMode' or 'modeType'
analytics.trackEvent('scan_initiated', { mode: 'home' });
analytics.trackEvent('community_post_created', { mode: 'home' });
```

### 4. Don't Over-Track
Avoid tracking every tiny interaction:
```typescript
// ❌ Too granular
analytics.trackEvent('button_hover');
analytics.trackEvent('input_focus');

// ✅ Track meaningful actions
analytics.trackEvent('scan_initiated');
analytics.trackEvent('item_saved_to_garage');
```

---

## Integration with Third-Party Services

### Mixpanel
```typescript
// In services/analytics.ts
import mixpanel from 'mixpanel-react-native';

trackEvent(event: AnalyticsEvent, properties?: AnalyticsProperties) {
  mixpanel.track(event, {
    ...properties,
    platform: 'react-native',
  });
}
```

### Amplitude
```typescript
import * as amplitude from '@amplitude/analytics-react-native';

trackEvent(event: AnalyticsEvent, properties?: AnalyticsProperties) {
  amplitude.track(event, properties);
}
```

### Firebase Analytics
```typescript
import analytics from '@react-native-firebase/analytics';

trackEvent(event: AnalyticsEvent, properties?: AnalyticsProperties) {
  analytics().logEvent(event, properties);
}
```

---

## Data Privacy Compliance

**GDPR/CCPA Compliance:**
- Never track PII (email, phone, address) without consent
- Provide opt-out mechanism in app settings
- Allow users to request data deletion
- Anonymize user IDs in analytics

**Example Opt-Out Implementation:**
```typescript
// In user settings
const handleOptOut = () => {
  analytics.reset();
  AsyncStorage.setItem('@analytics_opt_out', 'true');
};
```

---

## Production Checklist

Before launch, ensure:
- [ ] All critical user flows are tracked
- [ ] Screen views tracked on all major screens
- [ ] Monetization events ready (for when subscriptions launch)
- [ ] Error tracking integrated
- [ ] Analytics service connected to production backend (Mixpanel/Amplitude)
- [ ] Privacy policy mentions analytics collection
- [ ] GDPR opt-out mechanism implemented

---

## Monitoring Dashboard

**Key Metrics to Monitor:**
- Daily Active Users (DAU)
- Weekly Active Users (WAU)
- Retention (D1, D7, D30)
- Scan completion rate
- Community engagement rate
- Crash-free rate
- Average scans per user
- Premium conversion rate

**Create Alerts For:**
- Crash-free rate drops below 99%
- Scan completion rate drops below 85%
- Daily active users drop >20% day-over-day
- Any critical error spikes

---

## Resources

- [Mixpanel Documentation](https://developer.mixpanel.com/)
- [Amplitude Documentation](https://www.docs.developers.amplitude.com/)
- [Firebase Analytics](https://firebase.google.com/docs/analytics)
- [GDPR Compliance Guide](https://gdpr.eu/)
