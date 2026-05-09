'use client';

/**
 * Plays a simple 3-note ascending celebration sound using Web Audio API.
 */
export function playLevelUpSound() {
  if (typeof window === 'undefined') return;
  
  try {
    const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
    if (!AudioContextClass) return;
    
    const ctx = new AudioContextClass();
    const notes = [261.63, 329.63, 392.00]; // C4, E4, G4 (Ascending major chord)
    
    notes.forEach((freq, i) => {
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.2);
      
      gainNode.gain.setValueAtTime(0, ctx.currentTime + i * 0.2);
      gainNode.gain.linearRampToValueAtTime(0.2, ctx.currentTime + i * 0.2 + 0.05);
      gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + i * 0.2 + 0.2);
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.start(ctx.currentTime + i * 0.2);
      oscillator.stop(ctx.currentTime + i * 0.2 + 0.2);
    });
  } catch (error) {
    console.warn('Web Audio API not supported or blocked:', error);
  }
}
