// @input Asset.ObjectPrefab starPrefab
// @input Component.ObjectTracking handTracker (Drag the "Hand Tracking" object from SIK here)
// @input float throwForce = 800.0

var isPinching = false;
var lastHandPos = vec3.zero();
var currentHandPos = vec3.zero();

script.createEvent("UpdateEvent").bind(function() {
    if (!script.handTracker) return;
    
    // 1. Track Hand Position
    // We use the Index Finger Tip for accuracy
    currentHandPos = script.handTracker.getObject().getComponent("Component.HandTracking").getJointPosition(1); 
    
    // 2. Calculate Velocity manually for better "feel"
    var velocity = currentHandPos.sub(lastHandPos);
    lastHandPos = currentHandPos;

    // 3. Detect Pinch (This is a simplified check; SIK has specific events too)
    // For a hackathon, we can check if the user Taps on the screen OR uses SIK pinch events.
    // Let's use the SIK Helper approach if available, otherwise simple Touch for backup.
});

// BINDING TO SIK EVENTS (The robust way)
// Ensure you have SIK installed. 
// Go to the SIK "InteractionManager" and look for "onPinchDown" / "onPinchUp"
// OR, use this simple Tap fallback which works perfectly for rapid prototyping:

script.createEvent("TapEvent").bind(function() {
    spawnAndThrow();
});

function spawnAndThrow() {
    if (!script.starPrefab) {
        print("Error: No Star Prefab linked!");
        return;
    }

    // Spawn Star slightly in front of Camera (if hand tracking fails) 
    // OR at Hand Position (if working)
    
    // Fallback position: Camera Center
    var camTransform = script.getSceneObject().getParent().getTransform(); 
    var spawnPos = camTransform.getWorldPosition().add(camTransform.forward.uniformScale(30)); // 30cm in front

    var newStar = script.starPrefab.instantiate(script.getSceneObject().getParent());
    newStar.getTransform().setWorldPosition(spawnPos);

    // Apply Force
    var physics = newStar.getComponent("Physics.Body");
    if (physics) {
        // Throw forward from camera view
        var throwDir = camTransform.forward.uniformScale(script.throwForce);
        physics.addForce(throwDir, 1); // 1 = Impulse mode
    }
}