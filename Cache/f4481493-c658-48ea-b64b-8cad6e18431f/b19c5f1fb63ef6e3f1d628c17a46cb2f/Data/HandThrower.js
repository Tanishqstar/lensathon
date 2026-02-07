// @input SceneObject handTrackerObj {"label": "Hand Tracking 3D"}
// @input Asset.ObjectPrefab starPrefab
// @input SceneObject targetCloud
// @input float launchSpeed = 2500.0

var trackingComp = null;
var starInstance = null;
var isPinching = false;

// --- SETUP ---
if (script.handTrackerObj) {
    // Try to get the 3D component first
    trackingComp = script.handTrackerObj.getComponent("Component.ObjectTracking3D");
    // Fallback for older versions
    if (!trackingComp) trackingComp = script.handTrackerObj.getComponent("Component.ObjectTracking");
}

script.createEvent("UpdateEvent").bind(function() {
    if (!trackingComp) return;

    // 1. GET JOINTS (Index Tip = 8, Thumb Tip = 4)
    var indexTip = trackingComp.getJointWorldPosition(8);
    var thumbTip = trackingComp.getJointWorldPosition(4);

    // Safety: If position is (0,0,0), the hand is not tracked yet.
    if (indexTip.x === 0 && indexTip.y === 0 && indexTip.z === 0) return;

    // 2. MEASURE PINCH
    var dist = indexTip.distance(thumbTip);
    var pinchThreshold = 3.5; 

    if (dist < pinchThreshold) {
        // --- PINCHING (HOLDING) ---
        if (!isPinching) {
            isPinching = true;
            spawnStar(indexTip); // Pass position immediately
        }

        // FORCE MOVE: Snap star to hand every single frame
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

    // Move to hand INSTANTLY
    if (pos) starInstance.getTransform().setWorldPosition(pos);

    // Disable physics (Sleep) so gravity doesn't pull it down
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

            // Find Cloud
            if (script.targetCloud) {
                targetPos = script.targetCloud.getTransform().getWorldPosition();
            } else {
                // Fallback: Shoot Forward
                var cam = global.scene.getSceneObjectByName("Camera");
                var headPos = cam.getTransform().getWorldPosition();
                var handDir = startPos.sub(headPos).normalize();
                targetPos = startPos.add(handDir.uniformScale(100));
            }

            // Fire!
            var dir = targetPos.sub(startPos).normalize();
            pb.addForce(dir.uniformScale(script.launchSpeed), 1);
        }
        starInstance = null; // Let go
    }
}