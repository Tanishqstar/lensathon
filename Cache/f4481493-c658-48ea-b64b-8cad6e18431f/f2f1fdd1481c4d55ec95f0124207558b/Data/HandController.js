// @input Asset.ObjectPrefab prefabToSpawn {"label": "Throwable Prefab"}
// @input Component.Camera camera {"label": "Camera", "hint": "Needed for throw direction"}
// @input float throwForce = 2000.0 {"label": "Throw Strength"}
// @input float upwardArc = 0.2 {"label": "Upward Arc", "hint": "0.0 to 1.0. Adds lift to the throw."}
// @input float cooldown = 0.5 {"label": "Cooldown (sec)"}
 
// @ui {"widget":"separator"}
// @ui {"widget":"label", "label":"Hand Joints Setup"}
// @input SceneObject wrist
// @input SceneObject[] fingerTips {"label": "Fingertips (Thumb-Pinky)"}
 
// @ui {"widget":"separator"}
// @ui {"widget":"label", "label":"Detection Settings"}
// @input float fistThreshold = 8.0 {"label": "Fist Tightness"}
// @input float openThreshold = 12.0 {"label": "Open Width"}
// @input bool debugMode = true {"label": "Enable Debug Logs"}
 
// Internal State
var isPrimed = false;
var lastThrowTime = 0;
var handPositions = []; 
var velocitySamples = 5; // Increased samples for smoother velocity
 
function getTime() {
    return new Date().getTime() / 1000;
}
 
function onUpdate(eventData) {
    if (!script.wrist || script.fingerTips.length === 0 || !script.camera) {
        if(script.debugMode && getTime() % 2 > 1.9) print("Error: Assign Wrist, Fingertips, and Camera!");
        return;
    }
 
    var wristPos = script.wrist.getTransform().getWorldPosition();
    var avgDist = 0;
 
    for (var i = 0; i < script.fingerTips.length; i++) {
        if (script.fingerTips[i]) {
            var tipPos = script.fingerTips[i].getTransform().getWorldPosition();
            avgDist += wristPos.distance(tipPos);
        }
    }
    avgDist /= script.fingerTips.length;
 
    trackVelocity(wristPos);
 
    // --- Detection Logic ---
    if (avgDist < script.fistThreshold) {
        if (!isPrimed) {
            isPrimed = true;
            if(script.debugMode) print("State: PRIMED");
        }
    } 
    else if (avgDist > script.openThreshold && isPrimed) {
        if (getTime() - lastThrowTime > script.cooldown) {
            spawnObject(wristPos);
            lastThrowTime = getTime();
            isPrimed = false; 
        }
    }
}
 
function spawnObject(spawnPos) {
    if (!script.prefabToSpawn) return;
 
    var newObj = script.prefabToSpawn.instantiate(script.getSceneObject());
    newObj.getTransform().setWorldPosition(spawnPos);
 
    // 1. Calculate Direction
    var velocityVec = getAverageVelocity();
    var speed = velocityVec.length;
    var throwDir;
 
    // If hand is moving fast, use hand direction
    if (speed > 15.0) { 
        throwDir = velocityVec.normalize();
        if(script.debugMode) print("Throw Source: Hand Velocity");
    } 
    // If hand stopped moving (common in fake throws), use Camera Forward
    else {
        throwDir = script.camera.getTransform().getForward();
        if(script.debugMode) print("Throw Source: Camera Forward (Hand too slow)");
    }
 
    // 2. Add Upward Arc (To fight gravity slightly)
    var upVec = vec3.up();
    throwDir = throwDir.add(upVec.uniformScale(script.upwardArc)).normalize();
 
    // 3. Apply Force
    var physicsBody = newObj.getComponent("Physics.BodyComponent");
    if (physicsBody) {
        // Reset velocity just in case prefab had some
        physicsBody.velocity = vec3.zero(); 
 
        var finalForce = throwDir.uniformScale(script.throwForce);
        physicsBody.addForce(finalForce, Physics.ForceMode.Impulse);
 
        if(script.debugMode) print("Force Applied: " + script.throwForce);
    }
}
 
// --- Velocity Helper ---
function trackVelocity(currentPos) {
    handPositions.push(currentPos);
    if (handPositions.length > velocitySamples) {
        handPositions.shift();
    }
}
 
function getAverageVelocity() {
    if (handPositions.length < 2) return vec3.zero();
    // Calculate vector from oldest sample to newest sample
    var first = handPositions[0];
    var last = handPositions[handPositions.length - 1];
    // Scale up to represent "units per second" roughly (assuming 30-60fps)
    return last.sub(first).uniformScale(60.0); 
}
 
var updateEvent = script.createEvent("UpdateEvent");
updateEvent.bind(onUpdate);