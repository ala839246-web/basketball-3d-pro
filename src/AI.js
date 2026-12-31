import * as THREE from 'three';

export class AI {
    constructor(player, world) {
        this.player = player;
        this.world = world;
        this.difficulty = 1; // 1 to 5
    }

    setDifficulty(level) {
        this.difficulty = level;
        this.player.moveSpeed = 3 + level * 0.5;
    }

    update(dt) {
        const ballPos = this.world.ballBody.position;
        const aiPos = this.player.body.position;
        const hasBall = this.world.possessor === this.player;

        const input = { x: 0, z: 0, jump: false };

        if (hasBall) {
            // Move towards player's hoop (near z = -12)
            const targetPos = new THREE.Vector3(0, 0, -11);
            const dir = new THREE.Vector3(targetPos.x - aiPos.x, 0, targetPos.z - aiPos.z);
            if (dir.length() > 1) {
                dir.normalize();
                input.x = dir.x;
                input.z = dir.z;
            } else {
                // Close enough, shoot!
                // We need a way for AI to trigger shoot. 
                // Currently AI just calls player.update(dt, input).
                // Let's add shoot logic to AI or allow input.shoot.
                this.aiShoot();
            }
        } else {
            // Simple behavior: Follow the ball
            const dir = new THREE.Vector3(ballPos.x - aiPos.x, 0, ballPos.z - aiPos.z);
            if (dir.length() > 0.5) {
                dir.normalize();
                input.x = dir.x;
                input.z = dir.z;
            }

            // Jump if ball is high and close
            if (ballPos.y > 2 && Math.abs(ballPos.x - aiPos.x) < 1 && Math.abs(ballPos.z - aiPos.z) < 1) {
                input.jump = true;
            }
        }

        this.player.update(dt, input);
    }

    aiShoot() {
        if (this.world.possessor === this.player) {
            this.world.setPossessor(null);
            const ball = this.world.ballBody;
            const hoopPos = new THREE.Vector3(0, 3.05, -12); // AI shoots at Player hoop
            
            const dir = new THREE.Vector3().subVectors(hoopPos, ball.position).normalize();
            const power = 8 + Math.random() * 5;
            ball.velocity.set(dir.x * power, dir.y * power + 5, dir.z * power);
        }
    }
}
