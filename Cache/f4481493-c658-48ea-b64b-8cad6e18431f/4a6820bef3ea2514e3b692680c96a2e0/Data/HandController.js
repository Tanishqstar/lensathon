// @input SceneObject handTrackerObj {"label": "3D Hand Tracking Right"}
// @input Asset.ObjectPrefab starPrefab
// @input float launchSpeed = 2500.0

var indexJoint = null;
var thumbJoint = null;
var currentStar = null;
var isPinching = false;

// --- 1. SMART SETUP: FIND JOINTS AUTOMATICALLY ---
if (script.handTrackerObj) {
    // We search the children of the Hand Tracker to find the real joint objects
    // Common names for the tip joints in Lens Studio are "IndexFinger3" and "Thumb3"
    indexJoint = findChildByName(script.handTrackerObj, "IndexFinger3");
    if (!indexJoint) indexJoint = findChildByName(script.handTrackerObj, "Index 3"); // Try alternate name

    thumbJoint = findChildByName(script.handTrackerObj, "Thumb3");
    if (!thumbJoint) thumbJoint = findChildByName(script.handTrackerObj, "Thumb 3"); // Try alternate name
}

if (!indexJoint || !thumbJoint) {
    print("ERROR: Could not find joint objects! Make sure '3D Hand Tracking Right' is in the slot.");
} else {
    print("SUCCESS: Found joints! Ready to play.");
}

script.createEvent("UpdateEvent").bind(function() {
    if (!indexJoint || !thumbJoint) return;

    // --- 2. GET POSITIONS DIRECTLY ---
    // Now we just ask the objects where they are. 100% reliable.
    var indexPos = indexJoint.getTransform().getWorldPosition();
    var thumbPos = thumbJoint.getTransform().getWorldPosition();

    // Safety: If hand is hidden/lost, position usually snaps to 0,0,0
    if (indexPos.length < 0.1) return;

    // --- 3. PINCH LOGIC ---
    var distance = indexPos.distance(thumbPos);
    var pinchThreshold = 3.5; 

    if (distance < pinchThreshold) {
        // [STATE: HOLDING]
        if (!isPinching) {
            isPinching = true;
            spawnStar(indexPos); 
        }
        
        // SNAP TO HAND
        if (currentStar) {
            currentStar.getTransform().setWorldPosition(indexPos);
        }

    } else {
        // [STATE: RELEASED]
        if (isPinching) {
            isPinching = false;
            launchStar(); 
        }
    }
});

// Helper: Recursively find a child object by name
function findChildByName(obj, name) {
    if (obj.name === name) return obj;
    for (var i = 0; i < obj.getChildrenCount(); i++) {
        var result = findChildByName(obj.getChild(i), name);
        if (result) return result;
    }
    return null;
}

function spawnStar(pos) {
    if (!script.starPrefab || currentStar) return;

    currentStar = script.starPrefab.instantiate(script.getSceneObject().getParent());
    currentStar.getTransform().setWorldPosition(pos);
    
    // Disable physics while holding
    var pb = currentStar.getComponent("Physics.BodyComponent");
    if (pb) pb.enabled = false;
}

function launchStar() {
    if (currentStar) {
        var pb = currentStar.getComponent("Physics.BodyComponent");
        if (pb) {
            pb.enabled = true; 

            // Shoot Forward from Camera
            var cam = global.scene.getSceneObjectByName("Camera Object");
            if (!cam) cam = global.scene.getSceneObjectByName("Camera");
            
            var throwDir = vec3.forward();
            if (cam) throwDir = cam.getTransform().forward;

            pb.addForce(throwDir.uniformScale(script.launchSpeed), 1); 
        }
        currentStar = null; 
    }
}