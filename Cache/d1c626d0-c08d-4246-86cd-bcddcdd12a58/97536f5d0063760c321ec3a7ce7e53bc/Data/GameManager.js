// @input SceneObject handTrackerObj {"label": "Hand Tracking 3D Object"}
// @input Asset.ObjectPrefab starPrefab
// @input SceneObject targetCloud
// @input float launchSpeed = 2500.0

var trackingComp = null;
var starInstance = null;
var isPinching = false;

// SETUP: Find the tracker component
if (script.handTrackerObj) {
    // Try to find the specific 3D Hand Tracking component
    trackingComp = script.handTrackerObj.getComponent("Component.ObjectTracking3D");
    
    // Fallback for older versions if needed
    if (!trackingComp) {
        trackingComp = script.handTrackerObj.getComponent("Component.ObjectTracking");
    }
}

script.createEvent("UpdateEvent").bind(function() {
    if (!trackingComp) return;

    // 1. GET JOINTS (Index Tip = 8, Thumb Tip = 4)
    // Note: If you get an error here, check if the hand is visible in the camera!
    var indexTip = trackingComp.getJointWorldPosition(8);
    var thumbTip = trackingComp.getJointWorldPosition(4);

    // Safety: If hand is not visible (returns 0,0,0), stop
    if (indexTip.length === 0) return;

    // 2. MEASURE PINCH (Distance in cm)
    var dist = indexTip.distance(thumbTip);
    var pinchThreshold = 3.5; // Slightly larger threshold for 3D tracking stability

    if (dist < pinchThreshold) {
        // --- PINCHING (HOLDING) ---
        if (!isPinching) {
            isPinching = true;
            spawnStar(); 
        }
        
        // Move Star with Hand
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

function spawnStar() {
    if (!script.starPrefab || starInstance) return;

    starInstance = script.starPrefab.instantiate(script.getSceneObject().getParent());
    
    // Disable physics so we can hold it
    var pb = starInstance.getComponent("Physics.BodyComponent");
    if (pb) pb.enabled = false;
}

function launchStar() {
    if (starInstance) {
        var pb = starInstance.getComponent("Physics.BodyComponent");
        if (pb) {
            pb.enabled = true; // Turn physics back on

            // Aim at Cloud
            var startPos = starInstance.getTransform().getWorldPosition();
            var targetPos = vec3.zero();

            if (script.targetCloud) {
                targetPos = script.targetCloud.getTransform().getWorldPosition();
            } else {
                // Fallback: Shoot forward
                targetPos = startPos.add(vec3.forward().uniformScale(100));
            }

            // Fire!
            var dir = targetPos.sub(startPos).normalize();
            pb.addForce(dir.uniformScale(script.launchSpeed), 1);
        }
        starInstance = null; // Reset
    }
}