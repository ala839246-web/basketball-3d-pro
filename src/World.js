import * as THREE from 'three';

export class World {
    constructor(scene, physics) {
        this.scene = scene;
        this.physics = physics;
        this.meshes = [];
        
        this.initLights();
        this.initCourt();
        this.initHoop(new THREE.Vector3(0, 3.05, -7)); // Standard hoop height 10ft
        this.initBall();
        this.initParticles();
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
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);

        const spotLight = new THREE.SpotLight(0xffffff, 100);
        spotLight.position.set(0, 10, 0);
        spotLight.castShadow = true;
        spotLight.shadow.mapSize.width = 1024;
        spotLight.shadow.mapSize.height = 1024;
        this.scene.add(spotLight);
    }

    initCourt() {
        // Floor
        const geometry = new THREE.PlaneGeometry(15, 28);
        const material = new THREE.MeshStandardMaterial({ 
            color: 0xbc8f8f,
            roughness: 0.1,
            metalness: 0.1
        });
        const floor = new THREE.Mesh(geometry, material);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);
        this.physics.createGround();

        // Lines (Simple texture-less representation)
        const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const midLine = new THREE.Mesh(new THREE.PlaneGeometry(15, 0.1), lineMat);
        midLine.rotation.x = -Math.PI / 2;
        midLine.position.y = 0.01;
        this.scene.add(midLine);
    }

    initHoop(position) {
        // Backboard
        const bbGeom = new THREE.BoxGeometry(1.8, 1.05, 0.05);
        const bbMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
        const backboard = new THREE.Mesh(bbGeom, bbMat);
        backboard.position.set(position.x, position.y + 0.5, position.z - 0.1);
        this.scene.add(backboard);
        this.physics.createBox({ x: 0.9, y: 0.525, z: 0.025 }, backboard.position);

        // Rim
        const rimGeom = new THREE.TorusGeometry(0.225, 0.02, 16, 32);
        const rimMat = new THREE.MeshStandardMaterial({ color: 0xff4500 });
        const rim = new THREE.Mesh(rimGeom, rimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(position.x, position.y, position.z + 0.3);
        this.scene.add(rim);
        this.physics.createHoopPhysics(rim.position);

        // Post
        const postGeom = new THREE.BoxGeometry(0.2, 4, 0.2);
        const postMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
        const post = new THREE.Mesh(postGeom, postMat);
        post.position.set(position.x, 2, position.z - 0.5);
        this.scene.add(post);
    }

    initBall() {
        const radius = 0.12; // Standard basketball radius ~12cm
        const geometry = new THREE.SphereGeometry(radius, 32, 32);
        const material = new THREE.MeshStandardMaterial({ 
            color: 0xff8c00,
            roughness: 0.8,
            metalness: 0.1
        });
        this.ballMesh = new THREE.Mesh(geometry, material);
        this.ballMesh.castShadow = true;
        this.scene.add(this.ballMesh);

        this.ballBody = this.physics.createBall(radius, new THREE.Vector3(0, 5, 0));
    }

    update(dt = 0.016) {
        // Sync ball
        this.ballMesh.position.copy(this.ballBody.position);
        this.ballMesh.quaternion.copy(this.ballBody.quaternion);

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
