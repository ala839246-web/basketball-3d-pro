import * as THREE from 'three';
import { Physics } from './Physics.js';
import { World } from './World.js';
import { Player } from './Player.js';
import { AI } from './AI.js';
import { AudioManager } from './Audio.js';
import { Multiplayer } from './Multiplayer.js';

class Game {
    constructor() {
        this.container = document.getElementById('game-container');
        this.clock = new THREE.Clock();
        
        this.initThree();
        this.physics = new Physics();
        this.world = new World(this.scene, this.physics);
        this.audio = new AudioManager();
        
        this.player = new Player(this.scene, this.physics, 'assets/models/players/SG_11.glb');
        this.opponent = null; // AI or Second Player
        this.ai = null;
        this.multiplayer = null;

        this.score = { p1: 0, p2: 0 };
        this.gameTime = 120; // 2 minutes
        this.isGameOver = false;
        this.isMultiplayer = false;

        this.keys = {};
        this.input = { x: 0, z: 0, jump: false, shoot: false };
        this.shootCharge = 0;
        this.isCharging = false;

        this.initUI();
        this.initMobileControls();
        this.animate();
    }

    initThree() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x111111);

        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 5, 10);
        this.camera.lookAt(0, 0, 0);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.container.appendChild(this.renderer.domElement);

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    initMobileControls() {
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        if (isMobile) {
            document.getElementById('mobile-controls').classList.remove('hidden');
        }

        const joystickZone = document.getElementById('joystick-zone');
        const joystickThumb = document.getElementById('joystick-thumb');
        this.stickActive = false;

        const handleTouch = (e) => {
            const touch = e.touches[0];
            const rect = joystickZone.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            
            let dx = touch.clientX - centerX;
            let dy = touch.clientY - centerY;
            const dist = Math.sqrt(dx*dx + dy*dy);
            const maxDist = rect.width / 2;

            if (dist > maxDist) {
                dx *= maxDist / dist;
                dy *= maxDist / dist;
            }

            this.input.x = dx / maxDist;
            this.input.z = dy / maxDist;

            joystickThumb.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
        };

        joystickZone.addEventListener('touchstart', (e) => {
            this.stickActive = true;
            handleTouch(e);
        });

        joystickZone.addEventListener('touchmove', (e) => {
            if (this.stickActive) {
                e.preventDefault();
                handleTouch(e);
            }
        });

        joystickZone.addEventListener('touchend', () => {
            this.stickActive = false;
            this.input.x = 0;
            this.input.z = 0;
            joystickThumb.style.transform = `translate(-50%, -50%)`;
        });

        document.getElementById('btn-jump').addEventListener('touchstart', () => this.input.jump = true);
        document.getElementById('btn-jump').addEventListener('touchend', () => this.input.jump = false);

        const shootBtn = document.getElementById('btn-shoot');
        shootBtn.addEventListener('touchstart', () => {
            if (!this.isCharging) {
                this.isCharging = true;
                document.getElementById('shoot-meter-container').style.display = 'block';
            }
        });
        shootBtn.addEventListener('touchend', () => {
            if (this.isCharging) {
                this.shoot();
                this.isCharging = false;
                document.getElementById('shoot-meter-container').style.display = 'none';
                this.shootCharge = 0;
            }
        });
    }

    initUI() {
        document.getElementById('btn-offline').addEventListener('click', () => {
            if (this.audio && this.audio.ctx && this.audio.ctx.state === 'suspended') {
                this.audio.ctx.resume();
            }
            this.startOffline();
        });
        document.getElementById('btn-online').addEventListener('click', () => {
            if (this.audio && this.audio.ctx && this.audio.ctx.state === 'suspended') {
                this.audio.ctx.resume();
            }
            document.getElementById('menu-overlay').classList.add('hidden');
            document.getElementById('multiplayer-overlay').classList.remove('hidden');
            this.initMultiplayer();
        });

        document.getElementById('btn-host').addEventListener('click', () => this.multiplayer.host());
        document.getElementById('btn-join').addEventListener('click', () => {
            const id = document.getElementById('join-id-input').value;
            if (id) this.multiplayer.join(id);
        });

        document.querySelector('.btn-back').addEventListener('click', () => {
            document.getElementById('multiplayer-overlay').classList.add('hidden');
            document.getElementById('menu-overlay').classList.remove('hidden');
        });

        document.getElementById('btn-restart').addEventListener('click', () => location.reload());
        document.getElementById('btn-main-menu').addEventListener('click', () => location.reload());

        // Keyboard Input
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (e.code === 'Space') this.input.jump = true;
            if (e.code === 'KeyF') {
                if (!this.isCharging) {
                    this.isCharging = true;
                    document.getElementById('shoot-meter-container').style.display = 'block';
                }
            }
        });
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
            if (e.code === 'Space') this.input.jump = false;
            if (e.code === 'KeyF') {
                if (this.isCharging) {
                    this.shoot();
                    this.isCharging = false;
                    document.getElementById('shoot-meter-container').style.display = 'none';
                    this.shootCharge = 0;
                }
            }
        });
    }

    updateInput() {
        // Keyboard movement
        let kx = 0;
        let kz = 0;
        if (this.keys['KeyW'] || this.keys['ArrowUp']) kz -= 1;
        if (this.keys['KeyS'] || this.keys['ArrowDown']) kz += 1;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) kx -= 1;
        if (this.keys['KeyD'] || this.keys['ArrowRight']) kx += 1;

        if (kx !== 0 || kz !== 0) {
            const mag = Math.sqrt(kx * kx + kz * kz);
            this.input.x = kx / mag;
            this.input.z = kz / mag;
        } else if (!this.stickActive) {
            this.input.x = 0;
            this.input.z = 0;
        }
    }

    startOffline() {
        document.getElementById('menu-overlay').classList.add('hidden');
        document.getElementById('hud').classList.remove('hidden');
        
        this.opponent = new Player(this.scene, this.physics, 'assets/models/players/C_55.glb', true);
        this.ai = new AI(this.opponent, this.world);
        this.ai.setDifficulty(1);
    }

    initMultiplayer() {
        this.isMultiplayer = true;
        this.multiplayer = new Multiplayer(
            () => { // Connected
                document.getElementById('multiplayer-overlay').classList.add('hidden');
                document.getElementById('hud').classList.remove('hidden');
                document.getElementById('p2-label').innerText = 'OPPONENT';
                this.opponent = new Player(this.scene, this.physics, 'assets/models/players/C_55.glb');
            },
            (data) => { // Data received
                if (data.type === 'sync') {
                    this.opponent.body.position.set(data.pos.x, data.pos.y, data.pos.z);
                    this.opponent.input = data.input;
                }
            }
        );
    }

    shoot() {
        if (this.world.possessor === this.player) {
            this.world.setPossessor(null);
            const ball = this.world.ballBody;
            const hoopPos = new THREE.Vector3(0, 3.05, 12); // P1 shoots at AI hoop
            
            const dir = new THREE.Vector3().subVectors(hoopPos, ball.position).normalize();
            const power = 7 + this.shootCharge * 15;
            ball.velocity.set(dir.x * power, dir.y * power + 5, dir.z * power);
            this.audio.play('bounce');
        }
    }

    updateGameLogic(dt) {
        if (this.isGameOver) return;

        this.gameTime -= dt;
        if (this.gameTime <= 0) {
            this.endGame();
        }
        document.getElementById('game-timer').innerText = this.formatTime(this.gameTime);

        // Shoot Charging
        if (this.isCharging) {
            this.shootCharge = Math.min(this.shootCharge + dt, 1);
            document.getElementById('shoot-meter').style.width = (this.shootCharge * 100) + '%';
        }

        // Ball Possession Logic
        const ball = this.world.ballBody;
        if (!this.world.possessor) {
            const p1Pos = this.player.body.position;
            const distP1 = new THREE.Vector3(ball.position.x - p1Pos.x, ball.position.y - p1Pos.y, ball.position.z - p1Pos.z).length();
            if (distP1 < 1.2) {
                this.world.setPossessor(this.player);
            } else if (this.opponent) {
                const p2Pos = this.opponent.body.position;
                const distP2 = new THREE.Vector3(ball.position.x - p2Pos.x, ball.position.y - p2Pos.y, ball.position.z - p2Pos.z).length();
                if (distP2 < 1.2) {
                    this.world.setPossessor(this.opponent);
                }
            }
        }
// Ball Scoring Check
// P1 scores on AI hoop (near z = 12)
if (ball.position.y > 2.9 && ball.position.y < 3.2 && Math.abs(ball.position.x) < 0.5 && Math.abs(ball.position.z - 11.7) < 0.5) {
    if (ball.velocity.y < 0) {
        this.score.p1++;
        document.getElementById('score-p1').innerText = this.score.p1;
        this.audio.play('score');
        this.world.emitScoreParticles(new THREE.Vector3(0, 3.05, 11.7));
        ball.position.set(0, 5, 0);
        ball.velocity.set(0, 0, 0);
        this.world.setPossessor(null);
    }
}
// P2/AI scores on Player hoop (near z = -12)
if (ball.position.y > 2.9 && ball.position.y < 3.2 && Math.abs(ball.position.x) < 0.5 && Math.abs(ball.position.z + 11.7) < 0.5) {
    if (ball.velocity.y < 0) {
        this.score.p2++;
        document.getElementById('score-p2').innerText = this.score.p2;
        this.audio.play('score');
        this.world.emitScoreParticles(new THREE.Vector3(0, 3.05, -11.7));
        ball.position.set(0, 5, 0);
        ball.velocity.set(0, 0, 0);
        this.world.setPossessor(null);
    }
}

// Sync with multiplayer
if (this.isMultiplayer && this.multiplayer.conn) {
    this.multiplayer.send({
        type: 'sync',
        pos: this.player.body.position,
        input: this.input
    });
}
}
    formatTime(seconds) {
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }

    endGame() {
        this.isGameOver = true;
        this.audio.play('buzzer');
        document.getElementById('game-over-overlay').classList.remove('hidden');
        const result = this.score.p1 > this.score.p2 ? "YOU WIN!" : (this.score.p1 < this.score.p2 ? "GAME OVER" : "DRAW");
        document.getElementById('game-result-text').innerText = result;
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const dt = Math.min(this.clock.getDelta(), 0.1);

        this.updateInput();
        this.physics.update(dt);
        this.world.update(dt);
        this.player.update(dt, this.input);
        
        if (this.ai) this.ai.update(dt);
        else if (this.opponent) this.opponent.update(dt, this.opponent.input || {x:0, z:0, jump:false});

        this.updateGameLogic(dt);

        // Camera follow
        const targetPos = this.player.group.position;
        this.camera.position.lerp(new THREE.Vector3(targetPos.x, targetPos.y + 5, targetPos.z + 8), 0.1);
        this.camera.lookAt(targetPos.x, targetPos.y + 2, targetPos.z - 5);

        this.renderer.render(this.scene, this.camera);
    }
}

new Game();
