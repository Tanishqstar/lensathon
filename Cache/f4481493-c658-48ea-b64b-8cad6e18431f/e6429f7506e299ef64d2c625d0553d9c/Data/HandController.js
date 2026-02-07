// @input SceneObject handTrackerObj {"label": "3D Hand Tracking Right"}
// @input Asset.ObjectPrefab starPrefab
// @input SceneObject targetCloud
// @input float launchSpeed = 2500.0

var trackingComp = null;
var starInstance = null;
var isPinching = false;

// --- AUTO-SETUP ---
if (script.handTrackerObj) {
    // Try to get 3D component first (New Version)
    trackingComp = script.handTrackerObj.getComponent("Component.ObjectTracking3D");
    // Fallback (Old Version)
    if (!trackingComp) trackingComp = script.handTrackerObj.getComponent("Component.ObjectTracking");
}

script.createEvent("UpdateEvent").bind(function() {
    if (!trackingComp) return;

    // 1. GET JOINTS (Index Tip = 8, Thumb Tip = 4)
    var indexTip = trackingComp.getJointWorldPosition(8);
    var thumbTip = trackingComp.getJointWorldPosition(4);

    // Safety: If position is (0,0,0), hand is not visible.
    if (indexTip.x === 0 && indexTip.y === 0 && indexTip.z === 0) return;

    // 2. MEASURE PINCH
    var dist = indexTip.distance(thumbTip);
    var pinchThreshold = 3.5; 

    if (dist < pinchThreshold) {
        // --- PINCHING (HOLDING) ---
        if (!isPinching) {
            isPinching = true;
            spawnStar(indexTip); 
        }
        
        // SNAP TO HAND
        if (starInstance) {
            starInstance.getTransform().setWorldPosition(indexTip);
        }

    } else {
        // --- RELEASED (THROWING) ---
        if (isPinching) {
            isPinching = false;
            launchStar(); 
        }
    }
});

function spawnStar(pos) {
    if (!script.starPrefab || starInstance) return;

    starInstance = script.starPrefab.instantiate(script.getSceneObject().getParent());
    
    // Move to hand immediately
    if (pos) starInstance.getTransform().setWorldPosition(pos);
    
    // Disable physics so we can hold it
    var pb = starInstance.getComponent("Physics.BodyComponent");
    if (pb) pb.enabled = false;
}

function launchStar() {
    if (starInstance) {
        var pb = starInstance.getComponent("Physics.BodyComponent");
        if (pb) {
            pb.enabled = true; // Wake up physics

            // Aim at Cloud
            var startPos = starInstance.getTransform().getWorldPosition();
            var targetPos = vec3.zero();

            if (script.targetCloud) {
                targetPos = script.targetCloud.getTransform().getWorldPosition();
            } else {
                // Fallback: Shoot Forward relative to camera
                var cam = global.scene.getSceneObjectByName("Camera Object") || global.scene.getSceneObjectByName("Camera");
                if (cam) {
                   var headPos = cam.getTransform().getWorldPosition();
                   var handDir = startPos.sub(headPos).normalize();
                   targetPos = startPos.add(handDir.uniformScale(100));
                }
            }

            // Fire!
            var dir = targetPos.sub(startPos).normalize();
            pb.addForce(dir.uniformScale(script.launchSpeed), 1);
        }
        starInstance = null; 
    }
}