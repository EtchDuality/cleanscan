import { useState, useEffect, useRef } from 'react';
import { ProtocolStep } from '@/services/protocolLibrary';

interface GuidedModeState {
  currentStepIndex: number;
  isActive: boolean;
  isPaused: boolean;
  timeRemaining: number; // seconds
  hasTimer: boolean;
  totalSteps: number;
}

export function useGuidedMode(steps: ProtocolStep[]) {
  const [state, setState] = useState<GuidedModeState>({
    currentStepIndex: 0,
    isActive: false,
    isPaused: false,
    timeRemaining: 0,
    hasTimer: false,
    totalSteps: steps.length,
  });

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Get current step
  const currentStep = steps[state.currentStepIndex] || null;

  // Start guided mode
  const start = () => {
    setState(prev => ({
      ...prev,
      isActive: true,
      currentStepIndex: 0,
      isPaused: false,
    }));
    
    // Set timer for first step if it has dwell time
    if (steps[0]?.dwell_time_seconds) {
      setState(prev => ({
        ...prev,
        hasTimer: true,
        timeRemaining: steps[0].dwell_time_seconds || 0,
      }));
    }
  };

  // Stop guided mode
  const stop = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setState({
      currentStepIndex: 0,
      isActive: false,
      isPaused: false,
      timeRemaining: 0,
      hasTimer: false,
      totalSteps: steps.length,
    });
  };

  // Pause timer
  const pause = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setState(prev => ({ ...prev, isPaused: true }));
  };

  // Resume timer
  const resume = () => {
    setState(prev => ({ ...prev, isPaused: false }));
  };

  // Go to next step
  const nextStep = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const nextIndex = state.currentStepIndex + 1;
    
    if (nextIndex >= steps.length) {
      // Completed all steps
      stop();
      return false; // Indicate completion
    }

    const nextStepData = steps[nextIndex];
    setState(prev => ({
      ...prev,
      currentStepIndex: nextIndex,
      isPaused: false,
      hasTimer: !!nextStepData?.dwell_time_seconds,
      timeRemaining: nextStepData?.dwell_time_seconds || 0,
    }));

    return true; // Indicate more steps remaining
  };

  // Go to previous step
  const previousStep = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const prevIndex = Math.max(0, state.currentStepIndex - 1);
    const prevStepData = steps[prevIndex];
    
    setState(prev => ({
      ...prev,
      currentStepIndex: prevIndex,
      isPaused: false,
      hasTimer: !!prevStepData?.dwell_time_seconds,
      timeRemaining: prevStepData?.dwell_time_seconds || 0,
    }));
  };

  // Skip timer and go to next step immediately
  const skipTimer = () => {
    nextStep();
  };

  // Timer countdown effect
  useEffect(() => {
    if (!state.isActive || state.isPaused || !state.hasTimer || state.timeRemaining <= 0) {
      return;
    }

    timerRef.current = setInterval(() => {
      setState(prev => {
        const newTime = prev.timeRemaining - 1;
        
        if (newTime <= 0) {
          // Timer completed - auto-advance disabled, user must click Next
          return {
            ...prev,
            timeRemaining: 0,
            hasTimer: false,
          };
        }
        
        return {
          ...prev,
          timeRemaining: newTime,
        };
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [state.isActive, state.isPaused, state.hasTimer, state.timeRemaining]);

  // Format time as MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate progress percentage
  const progress = state.totalSteps > 0 
    ? ((state.currentStepIndex + 1) / state.totalSteps) * 100 
    : 0;

  return {
    // State
    currentStep,
    currentStepIndex: state.currentStepIndex,
    isActive: state.isActive,
    isPaused: state.isPaused,
    timeRemaining: state.timeRemaining,
    hasTimer: state.hasTimer,
    totalSteps: state.totalSteps,
    progress,
    isLastStep: state.currentStepIndex === steps.length - 1,
    isFirstStep: state.currentStepIndex === 0,
    
    // Actions
    start,
    stop,
    pause,
    resume,
    nextStep,
    previousStep,
    skipTimer,
    formatTime,
  };
}
