// Optimized sound manager - minimal implementation for performance
class SoundManager {
  private enabled = false;

  play(sound: string, options: { volume?: number } = {}) {
    // Disabled for performance optimization
    return;
  }
  
  stop() {
    // Disabled for performance optimization
    return;
  }
  
}

export const soundManager = new SoundManager();