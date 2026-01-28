import { Player } from '../entities/Player';

export class SurvivalSystem {
  private hungerTimer = 0;
  private regenTimer = 0;
  private lastY = 0;
  private fallStartY = 0;
  private isFalling = false;
  
  update(player: Player, deltaTime: number): void {
    this.updateHunger(player, deltaTime);
    this.updateRegen(player, deltaTime);
    this.updateFallDamage(player);
  }
  
  private updateHunger(player: Player, deltaTime: number): void {
    this.hungerTimer += deltaTime;
    
    // Decrease hunger every 80 seconds
    if (this.hungerTimer >= 80) {
      this.hungerTimer = 0;
      if (player.saturation > 0) {
        player.saturation = Math.max(0, player.saturation - 1);
      } else if (player.hunger > 0) {
        player.hunger = Math.max(0, player.hunger - 1);
      }
    }
    
    // Starvation damage
    if (player.hunger <= 0) {
      this.hungerTimer += deltaTime * 2;
      if (this.hungerTimer >= 4) {
        this.hungerTimer = 0;
        player.takeDamage(1);
      }
    }
  }
  
  private updateRegen(player: Player, deltaTime: number): void {
    if (player.hunger >= 18 && player.health < player.maxHealth) {
      this.regenTimer += deltaTime;
      if (this.regenTimer >= 4) {
        this.regenTimer = 0;
        player.heal(1);
        if (player.saturation > 0) {
          player.saturation -= 1;
        } else {
          player.hunger -= 1;
        }
      }
    }
  }
  
  private updateFallDamage(player: Player): void {
    if (!player.isGrounded) {
      if (!this.isFalling && player.velocity.y < 0) {
        this.isFalling = true;
        this.fallStartY = this.lastY;
      }
    } else {
      if (this.isFalling) {
        const fallDistance = this.fallStartY - player.position.y;
        if (fallDistance > 3) {
          const damage = Math.floor(fallDistance - 3);
          player.takeDamage(damage);
        }
        this.isFalling = false;
      }
    }
    this.lastY = player.position.y;
  }
  
  eat(player: Player, foodValue: number, saturationValue: number): void {
    player.hunger = Math.min(player.maxHunger, player.hunger + foodValue);
    player.saturation = Math.min(player.hunger, player.saturation + saturationValue);
  }
}
