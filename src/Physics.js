import * as CANNON from 'cannon-es';

export class Physics {
    constructor() {
        this.world = new CANNON.World();
        this.world.gravity.set(0, -9.82, 0);
        this.world.allowSleep = true;
        this.world.broadphase = new CANNON.SAPBroadphase(this.world);
        
        // Materials
        this.groundMaterial = new CANNON.Material('groundMaterial');
        this.ballMaterial = new CANNON.Material('ballMaterial');
        
        const groundBallContactMaterial = new CANNON.ContactMaterial(
            this.groundMaterial,
            this.ballMaterial,
            {
                friction: 0.4,
                restitution: 0.8 // High bounce
            }
        );
        this.world.addContactMaterial(groundBallContactMaterial);
    }

    update(dt) {
        this.world.step(1 / 60, dt, 3);
    }

    createBall(radius, position) {
        const shape = new CANNON.Sphere(radius);
        const body = new CANNON.Body({
            mass: 0.6, // Standard basketball mass in kg
            shape: shape,
            material: this.ballMaterial,
            linearDamping: 0.1,
            angularDamping: 0.1
        });
        body.position.copy(position);
        this.world.addBody(body);
        body.wakeUp();
        return body;
    }

    createGround() {
        const shape = new CANNON.Plane();
        const body = new CANNON.Body({
            mass: 0, // Static
            shape: shape,
            material: this.groundMaterial
        });
        body.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
        this.world.addBody(body);
        return body;
    }

    createBox(halfExtents, position, mass = 0) {
        const shape = new CANNON.Box(new CANNON.Vec3(halfExtents.x, halfExtents.y, halfExtents.z));
        const body = new CANNON.Body({
            mass: mass,
            shape: shape,
            position: new CANNON.Vec3(position.x, position.y, position.z)
        });
        this.world.addBody(body);
        return body;
    }

    createHoopPhysics(position) {
        // Simple static cylinder for the rim collision (approximate)
        const shape = new CANNON.Cylinder(0.45, 0.45, 0.05, 16);
        const body = new CANNON.Body({
            mass: 0,
            shape: shape,
            position: new CANNON.Vec3(position.x, position.y, position.z)
        });
        this.world.addBody(body);
        return body;
    }
}
