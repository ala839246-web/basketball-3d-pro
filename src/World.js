import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class World {
    constructor(scene, physics) {
        this.scene = scene;
        this.physics = physics;
        this.meshes = [];
        
        this.initLights();
        this.initCourt();
        this.initHoops();
        this.initBall();
        this.initParticles();
        this.possessor = null;
        this.dribbleTime = 0;
    }

    setPossessor(player) {
        this.possessor = player;
    }

    initParticles() {
        this.particles = [];
        const geometry = new THREE.SphereGeometry(0.05, 4, 4);
        const material = new THREE.MeshBasicMaterial({ color: 0xffff00 });
        this.particleGroup = new THREE.Group();
        this.scene.add(this.particleGroup);

        for (let i = 0; i < 20; i++) {
            const p = new THREE.Mesh(geometry, material);
            p.visible = false;
            this.particleGroup.add(p);
            this.particles.push({
                mesh: p,
                velocity: new THREE.Vector3(),
                life: 0
            });
        }
    }

    emitScoreParticles(position) {
        this.particles.forEach((p, i) => {
            p.mesh.position.copy(position);
            p.mesh.visible = true;
            p.velocity.set(
                (Math.random() - 0.5) * 5,
                Math.random() * 5,
                (Math.random() - 0.5) * 5
            );
            p.life = 1.0;
        });
    }

    initLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const spotLight = new THREE.SpotLight(0xffffff, 150);
        spotLight.position.set(0, 15, 0);
        spotLight.castShadow = true;
        spotLight.shadow.mapSize.width = 2048;
        spotLight.shadow.mapSize.height = 2048;
        this.scene.add(spotLight);
    }

    initCourt() {
        const loader = new GLTFLoader();
        loader.load('assets/models/court.glb', (gltf) => {
            const court = gltf.scene;
            court.position.set(0, 0, 0);
            court.traverse(child => {
                if (child.isMesh) {
                    child.receiveShadow = true;
                    child.castShadow = true;
                }
            });
            this.scene.add(court);
        }, undefined, (error) => {
            console.error('Error loading court.glb:', error);
            // Fallback primitive floor if model fails
            const geometry = new THREE.PlaneGeometry(15, 28);
            const material = new THREE.MeshStandardMaterial({ color: 0xbc8f8f, roughness: 0.1, metalness: 0.1 });
            const floor = new THREE.Mesh(geometry, material);
            floor.rotation.x = -Math.PI / 2;
            floor.receiveShadow = true;
            this.scene.add(floor);
        });

        this.physics.createGround();
    }

    initHoops() {
        const loader = new GLTFLoader();
        loader.load('assets/models/hoop.glb', (gltf) => {
            // Hoop 1 (Player end / negative Z)
            const hoop1 = gltf.scene.clone();
            hoop1.position.set(0, 0, -12);
            hoop1.rotation.y = 0;
            hoop1.traverse(child => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
                if (child.name === 'ring') {
                    child.position.set(0, 3.05, 0.3);
                }
            });
            this.scene.add(hoop1);
            this.physics.createHoopPhysics(new THREE.Vector3(0, 3.05, -11.7));
            this.physics.createBox({ x: 0.9, y: 0.525, z: 0.025 }, new THREE.Vector3(0, 3.55, -12.1));

            // Hoop 2 (AI end / positive Z)
            const hoop2 = gltf.scene.clone();
            hoop2.position.set(0, 0, 12);
            hoop2.rotation.y = Math.PI;
            hoop2.traverse(child => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
                if (child.name === 'ring') {
                    child.position.set(0, 3.05, 0.3);
                }
            });
            this.scene.add(hoop2);
            this.physics.createHoopPhysics(new THREE.Vector3(0, 3.05, 11.7));
            this.physics.createBox({ x: 0.9, y: 0.525, z: 0.025 }, new THREE.Vector3(0, 3.55, 12.1));
        }, undefined, (error) => {
            console.error('Error loading hoop.glb:', error);
        });
    }

    initBall() {
        const radius = 0.12; // Standard basketball radius ~12cm
        this.ballMesh = new THREE.Group();
        this.scene.add(this.ballMesh);

        const loader = new GLTFLoader();
        loader.load('assets/models/players/ball.glb', (gltf) => {
            const ballModel = gltf.scene;
            ballModel.scale.set(1.2, 1.2, 1.2);
            ballModel.traverse(child => {
                if (child.isMesh) {
                    child.castShadow = true;
                }
            });
            this.ballMesh.add(ballModel);
        }, undefined, (error) => {
            console.error('Error loading ball.glb:', error);
            const geometry = new THREE.SphereGeometry(radius, 32, 32);
            const material = new THREE.MeshStandardMaterial({ 
                color: 0xff8c00,
                roughness: 0.8,
                metalness: 0.1
            });
            const fallbackMesh = new THREE.Mesh(geometry, material);
            fallbackMesh.castShadow = true;
            this.ballMesh.add(fallbackMesh);
        });

        this.ballBody = this.physics.createBall(radius, new THREE.Vector3(0, 5, 0));
    }

    update(dt = 0.016) {
        if (this.possessor) {
            // Ball follows possessor hand
            this.dribbleTime += dt * 10;
            const bounce = Math.abs(Math.sin(this.dribbleTime)) * 0.6;
            
            // Calculate hand position (approximate)
            const playerPos = this.possessor.group.position;
            const playerRot = this.possessor.group.rotation.y;
            
            // Position ball to the side and front of player
            const handOffset = new THREE.Vector3(0.5, 0.8 + bounce, 0.5);
            handOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), playerRot);
            
            const targetPos = playerPos.clone().add(handOffset);
            this.ballMesh.position.copy(targetPos);
            
            // Sync physics body to mesh so it's ready when released
            this.ballBody.position.set(targetPos.x, targetPos.y, targetPos.z);
            this.ballBody.velocity.set(0, 0, 0);
            this.ballBody.angularVelocity.set(0, 0, 0);
        } else if (this.ballMesh && this.ballBody) {
            // Sync ball mesh to physics
            this.ballMesh.position.copy(this.ballBody.position);
            this.ballMesh.quaternion.copy(this.ballBody.quaternion);
        }

        // Update particles
        this.particles.forEach(p => {
            if (p.life > 0) {
                p.mesh.position.addScaledVector(p.velocity, dt);
                p.velocity.y -= 9.8 * dt; // Gravity
                p.life -= dt;
                p.mesh.scale.setScalar(p.life);
                if (p.life <= 0) p.mesh.visible = false;
            }
        });
    }
}
