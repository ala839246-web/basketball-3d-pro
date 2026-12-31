import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class Player {
    constructor(scene, physics, modelPath = 'assets/models/players/SG_11.glb', isAI = false) {
        this.scene = scene;
        this.physics = physics;
        this.isAI = isAI;
        this.moveSpeed = 6;
        this.jumpForce = 7;
        this.canJump = true;
        
        this.group = new THREE.Group();
        this.scene.add(this.group);
        
        this.mixer = null;
        this.animations = {};
        this.currentAction = null;

        this.initMesh(modelPath);
        this.initPhysics();
        
        this.velocity = new THREE.Vector3();
    }

    initMesh(modelPath) {
        const loader = new GLTFLoader();
        loader.load(modelPath, (gltf) => {
            this.model = gltf.scene;
            this.model.scale.set(1, 1, 1);
            this.model.position.set(0, -0.9, 0);
            
            this.model.traverse(child => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });
            this.group.add(this.model);

            if (gltf.animations && gltf.animations.length > 0) {
                this.mixer = new THREE.AnimationMixer(this.model);
                gltf.animations.forEach((clip) => {
                    this.animations[clip.name.toLowerCase()] = clip;
                });
                const idleClip = this.animations['idle'] || gltf.animations[0];
                if (idleClip) {
                    this.currentAction = this.mixer.clipAction(idleClip);
                    this.currentAction.play();
                }
            }
        }, undefined, (error) => {
            console.error('Error loading player model:', error, modelPath);
            const material = new THREE.MeshStandardMaterial({ color: this.isAI ? 0xef4444 : 0x3b82f6 });
            const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.3), material);
            torso.position.y = 1.1;
            this.group.add(torso);
        });
    }

    initPhysics() {
        const shape = new CANNON.Box(new CANNON.Vec3(0.4, 0.9, 0.4));
        this.body = new CANNON.Body({
            mass: 80,
            shape: shape,
            fixedRotation: true
        });
        this.body.position.set(0, 1, this.isAI ? 8 : -8);
        this.physics.world.addBody(this.body);
    }

    playAnimation(name) {
        if (!this.mixer || !this.animations[name]) return;
        const newAction = this.mixer.clipAction(this.animations[name]);
        if (this.currentAction !== newAction) {
            if (this.currentAction) {
                this.currentAction.fadeOut(0.2);
            }
            newAction.reset().fadeIn(0.2).play();
            this.currentAction = newAction;
        }
    }

    update(dt, input = { x: 0, z: 0, jump: false }) {
        if (this.mixer) {
            this.mixer.update(dt);
        }

        // Movement
        const targetVelX = input.x * this.moveSpeed;
        const targetVelZ = input.z * this.moveSpeed;
        this.body.velocity.x = THREE.MathUtils.lerp(this.body.velocity.x, targetVelX, 0.2);
        this.body.velocity.z = THREE.MathUtils.lerp(this.body.velocity.z, targetVelZ, 0.2);

        if (input.jump && this.canJump) {
            this.body.velocity.y = this.jumpForce;
            this.canJump = false;
            input.jump = false;
        }

        if (Math.abs(this.body.velocity.y) < 0.1 && this.body.position.y <= 1.05) {
            this.canJump = true;
        }

        // Clamp to court bounds
        this.body.position.x = Math.max(-7, Math.min(7, this.body.position.x));
        this.body.position.z = Math.max(-13, Math.min(13, this.body.position.z));

        // Sync Mesh
        this.group.position.copy(this.body.position);
        
        // Face movement direction
        const isMoving = input.x !== 0 || input.z !== 0;
        if (isMoving) {
            const angle = Math.atan2(input.x, input.z);
            this.group.rotation.y = THREE.MathUtils.lerp(this.group.rotation.y, angle, 0.2);
            this.playAnimation('run') || this.playAnimation('walk');
        } else {
            this.playAnimation('idle');
        }
    }
}
