import { analytics } from './analytics';

interface PerformanceMetrics {
  scan_time?: number;
  protocol_render_time?: number;
  guided_completion_time?: number;
  detection_time?: number;
  validation_time?: number;
}

class PerformanceMonitor {
  private timers: Map<string, number> = new Map();
  private metrics: PerformanceMetrics = {};

  startTimer(key: string) {
    this.timers.set(key, Date.now());
  }

  endTimer(key: string): number | null {
    const startTime = this.timers.get(key);
    if (!startTime) {
      console.warn(`[Performance] Timer '${key}' was not started`);
      return null;
    }

    const duration = Date.now() - startTime;
    this.timers.delete(key);

    // Store metric
    this.metrics[key as keyof PerformanceMetrics] = duration;

    // Log to analytics
    analytics.trackEvent('performance_metric', {
      metric: key,
      duration_ms: duration,
    });

    console.log(`[Performance] ${key}: ${duration}ms`);
    return duration;
  }

  getMetric(key: string): number | undefined {
    return this.metrics[key as keyof PerformanceMetrics];
  }

  getAllMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  clearMetrics() {
    this.metrics = {};
    this.timers.clear();
  }

  // Convenience methods for common operations
  startScan() {
    this.startTimer('scan_time');
  }

  endScan() {
    return this.endTimer('scan_time');
  }

  startProtocolRender() {
    this.startTimer('protocol_render_time');
  }

  endProtocolRender() {
    return this.endTimer('protocol_render_time');
  }

  startGuidedMode() {
    this.startTimer('guided_completion_time');
  }

  endGuidedMode() {
    const duration = this.endTimer('guided_completion_time');
    if (duration) {
      analytics.trackEvent('guided_mode_performance', {
        total_time_seconds: Math.round(duration / 1000),
      });
    }
    return duration;
  }

  startDetection() {
    this.startTimer('detection_time');
  }

  endDetection() {
    return this.endTimer('detection_time');
  }

  startValidation() {
    this.startTimer('validation_time');
  }

  endValidation() {
    return this.endTimer('validation_time');
  }

  // Report summary
  reportSummary() {
    const metrics = this.getAllMetrics();
    console.log('[Performance Summary]', JSON.stringify(metrics, null, 2));
    analytics.trackEvent('performance_summary', metrics);
  }
}

export const performance = new PerformanceMonitor();
