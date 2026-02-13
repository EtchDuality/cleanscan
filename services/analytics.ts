/**
 * Analytics Service
 * Tracks user behavior, feature usage, and app performance
 */

export type AnalyticsEvent =
  // Onboarding
  | 'onboarding_started'
  | 'onboarding_completed'
  | 'mode_selected'
  
  // Scanning
  | 'scan_initiated'
  | 'scan_started'
  | 'scan_completed'
  | 'scan_failed'
  | 'analysis_viewed'
  | 'protocol_loaded'
  | 'validation_blocked'
  | 'guided_started'
  | 'guided_completed'
  
  // Garage/Registry
  | 'item_saved_to_garage'
  | 'garage_viewed'
  | 'maintenance_scheduled'
  | 'notification_enabled'
  
  // Community
  | 'community_post_created'
  | 'community_post_liked'
  | 'community_post_shared'
  | 'community_comment_added'
  
  // Monetization
  | 'paywall_viewed'
  | 'subscription_started'
  | 'free_trial_started'
  | 'upgrade_clicked'
  
  // Engagement
  | 'recipe_saved'
  | 'chemical_checker_used'
  | 'social_share_attempted'
  | 'mode_switched'
  
  // Retention
  | 'app_opened'
  | 'daily_active'
  | 'weekly_active';

export interface AnalyticsProperties {
  [key: string]: string | number | boolean | undefined;
}

interface AnalyticsUser {
  userId?: string;
  email?: string;
  primaryMode?: string;
  createdAt?: Date;
  isPremium?: boolean;
}

class AnalyticsService {
  private initialized = false;
  private currentUser: AnalyticsUser | null = null;
  private sessionId: string;
  private sessionStartTime: number;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.sessionStartTime = Date.now();
  }

  /**
   * Initialize analytics service
   * In production, integrate with Mixpanel, Amplitude, or Firebase Analytics
   */
  initialize() {
    if (this.initialized) return;

    // Log initialization
    console.log('[Analytics] Initialized', {
      sessionId: this.sessionId,
      platform: 'react-native',
    });

    this.initialized = true;
    this.trackEvent('app_opened');
  }

  /**
   * Identify the current user
   */
  identifyUser(user: AnalyticsUser) {
    this.currentUser = user;
    
    console.log('[Analytics] User identified', {
      userId: user.userId,
      primaryMode: user.primaryMode,
      isPremium: user.isPremium,
    });

    // In production: Send to analytics backend
    // mixpanel.identify(user.userId);
    // mixpanel.people.set(user);
  }

  /**
   * Track an event
   */
  trackEvent(event: AnalyticsEvent, properties?: AnalyticsProperties) {
    if (!this.initialized) {
      this.initialize();
    }

    const enrichedProperties = {
      ...properties,
      sessionId: this.sessionId,
      userId: this.currentUser?.userId,
      primaryMode: this.currentUser?.primaryMode,
      isPremium: this.currentUser?.isPremium || false,
      timestamp: new Date().toISOString(),
      sessionDuration: Date.now() - this.sessionStartTime,
    };

    console.log(`[Analytics] Event: ${event}`, enrichedProperties);

    // In production: Send to analytics backend
    // mixpanel.track(event, enrichedProperties);
    // amplitude.logEvent(event, enrichedProperties);
  }

  /**
   * Track screen view
   */
  trackScreen(screenName: string, properties?: AnalyticsProperties) {
    this.trackEvent('app_opened', {
      screen: screenName,
      ...properties,
    });
  }

  /**
   * Track timing (e.g., how long something took)
   */
  trackTiming(category: string, variable: string, timeMs: number) {
    this.trackEvent('app_opened', {
      timingCategory: category,
      timingVariable: variable,
      timingValue: timeMs,
    });
  }

  /**
   * Track error
   */
  trackError(error: Error, context?: AnalyticsProperties) {
    console.error('[Analytics] Error tracked', error, context);

    // In production: Send to crash reporting service
    // Sentry.captureException(error, { extra: context });
  }

  /**
   * Track conversion funnel step
   */
  trackFunnelStep(funnelName: string, step: number, stepName: string) {
    this.trackEvent('app_opened', {
      funnelName,
      funnelStep: step,
      funnelStepName: stepName,
    });
  }

  /**
   * Track revenue event (subscriptions, in-app purchases)
   */
  trackRevenue(amount: number, currency: string, productId: string) {
    this.trackEvent('subscription_started', {
      revenue: amount,
      currency,
      productId,
    });

    // In production: Send revenue to analytics
    // mixpanel.people.track_charge(amount);
  }

  /**
   * Reset user session (on logout)
   */
  reset() {
    this.currentUser = null;
    this.sessionId = this.generateSessionId();
    this.sessionStartTime = Date.now();

    console.log('[Analytics] Session reset');
    
    // In production: Reset analytics identity
    // mixpanel.reset();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  }
}

// Singleton instance
export const analytics = new AnalyticsService();

// Helper hooks for React components
export function useAnalytics() {
  return {
    trackEvent: (event: AnalyticsEvent, properties?: AnalyticsProperties) =>
      analytics.trackEvent(event, properties),
    trackScreen: (screenName: string, properties?: AnalyticsProperties) =>
      analytics.trackScreen(screenName, properties),
    identifyUser: (user: AnalyticsUser) => analytics.identifyUser(user),
  };
}
