export class DayNightCycle {
  private time = 0; // 0-24000 ticks
  private readonly ticksPerDay = 24000;
  private readonly dayLength = 12000; // 0-12000 is day
  private timeScale = 1; // 1 = 20 min cycle
  
  update(deltaTime: number): void {
    const ticksPerSecond = this.ticksPerDay / (20 * 60) * this.timeScale;
    this.time = (this.time + ticksPerSecond * deltaTime) % this.ticksPerDay;
  }
  
  getTime(): number { return this.time; }
  setTime(time: number): void { this.time = time % this.ticksPerDay; }
  
  isDay(): boolean { return this.time < this.dayLength; }
  isNight(): boolean { return !this.isDay(); }
  
  getSunAngle(): number {
    return (this.time / this.ticksPerDay) * Math.PI * 2;
  }
  
  getDayProgress(): number {
    return this.time / this.ticksPerDay;
  }
  
  getSkyColor(): { r: number; g: number; b: number } {
    const progress = this.getDayProgress();
    if (progress < 0.25) { // Morning
      return { r: 0.53, g: 0.81, b: 0.92 };
    } else if (progress < 0.5) { // Day
      return { r: 0.53, g: 0.81, b: 0.92 };
    } else if (progress < 0.54) { // Sunset
      return { r: 0.98, g: 0.6, b: 0.4 };
    } else if (progress < 0.96) { // Night
      return { r: 0.05, g: 0.05, b: 0.15 };
    } else { // Sunrise
      return { r: 0.98, g: 0.7, b: 0.5 };
    }
  }
  
  getSunIntensity(): number {
    const progress = this.getDayProgress();
    if (progress < 0.5) return 1.0;
    if (progress < 0.54) return 1.0 - (progress - 0.5) * 25;
    if (progress < 0.96) return 0.1;
    return 0.1 + (progress - 0.96) * 22.5;
  }
}
