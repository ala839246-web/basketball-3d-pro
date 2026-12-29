import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Player {
    constructor(scene, physics, color = 0x3b82f6, isAI = false) {
        this.scene = scene;
        this.physics = physics;
        this.isAI = isAI;
        this.moveSpeed = 5;
        this.jumpForce = 5;
        this.canJump = true;
        
        this.group = new THREE.Group();
        this.scene.add(this.group);
        
        this.initMesh(color);
        this.initPhysics();
        
        this.velocity = new THREE.Vector3();
        this.animationTime = 0;
    }

    initMesh(color) {
        const material = new THREE.MeshStandardMaterial({ color: color });
        
        // Torso
        this.torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.3), material);
        this.torso.position.y = 1.1;
        this.group.add(this.torso);

        // Head
        this.head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), material);
        this.head.position.y = 1.6;
        this.group.add(this.head);

        // Limbs
        this.leftArm = this.createLimb(0.1, 0.5, material, new THREE.Vector3(-0.35, 1.35, 0));
        this.rightArm = this.createLimb(0.1, 0.5, material, new THREE.Vector3(0.35, 1.35, 0));
        this.leftLeg = this.createLimb(0.15, 0.6, material, new THREE.Vector3(-0.15, 0.5, 0));
        this.rightLeg = this.createLimb(0.15, 0.6, material, new THREE.Vector3(0.15, 0.5, 0));

        this.group.traverse(child => {
            if (child.isMesh) child.castShadow = true;
        });
    }

    createLimb(width, height, material, position) {
        const limb = new THREE.Mesh(new THREE.BoxGeometry(width, height, width), material);
        limb.position.copy(position);
        this.group.add(limb);
        return limb;
    }

    initPhysics() {
        const shape = new CANNON.Box(new CANNON.Vec3(0.3, 0.9, 0.2));
        this.body = new CANNON.Body({
            mass: 80,
            shape: shape,
            fixedRotation: true
        });
        this.body.position.set(0, 1, this.isAI ? 5 : -5);
        this.physics.world.addBody(this.body);
    }

    update(dt, input = { x: 0, z: 0, jump: false }) {
        // Movement
        this.body.velocity.x = input.x * this.moveSpeed;
        this.body.velocity.z = input.z * this.moveSpeed;

        if (input.jump && this.canJump) {
            this.body.velocity.y = this.jumpForce;
            this.canJump = false;
        }

        // Reset jump (simple ground check)
        if (Math.abs(this.body.velocity.y) < 0.1) {
            this.canJump = true;
        }

        // Sync Mesh
        this.group.position.set(this.body.position.x, this.body.position.y - 0.9, this.body.position.z);
        
        // Face movement direction
        if (input.x !== 0 || input.z !== 0) {
            const angle = Math.atan2(input.x, input.z);
            this.group.rotation.y = angle;
            
            // Running Animation
            this.animationTime += dt * 10;
            const swing = Math.sin(this.animationTime) * 0.5;
            this.leftLeg.rotation.x = swing;
            this.rightLeg.rotation.x = -swing;
            this.leftArm.rotation.x = -swing;
            this.rightArm.rotation.x = swing;
        } else {
            // Idle
            this.leftLeg.rotation.x = 0;
            this.rightLeg.rotation.x = 0;
            this.leftArm.rotation.x = 0;
            this.rightArm.rotation.x = 0;
        }
    }
}
