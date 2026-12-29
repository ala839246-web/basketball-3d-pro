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

        const input = { x: 0, z: 0, jump: false };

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

        this.player.update(dt, input);
    }
}
