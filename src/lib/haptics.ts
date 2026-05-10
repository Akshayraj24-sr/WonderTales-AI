'use client';

/**
 * Utility for mobile haptic feedback.
 */
export const haptic = {
  /** Light tap feedback */
  tap: () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(30);
    }
  },
  /** Feedback for special achievements or unlocks */
  success: () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([50, 30, 50]);
    }
  },
  /** Feedback for completing a significant task (like a story) */
  completion: () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(100);
    }
  }
};
