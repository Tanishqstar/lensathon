// @input SceneObject indexObject {"label": "MyIndexTip"}
// @input SceneObject thumbObject {"label": "MyThumbTip"}
// @input Asset.ObjectPrefab starPrefab
// @input float launchSpeed = 2500.0

var currentStar = null;
var isPinching = false;

script.createEvent("UpdateEvent").bind(function() {
    // 1. Safety Check
    if (!script.indexObject || !script.thumbObject) return;

    var indexPos = script.indexObject.getTransform().getWorldPosition();
    var thumbPos = script.thumbObject.getTransform().getWorldPosition();
    
    // 2. CHECK DISTANCE
    var distance = indexPos.distance(thumbPos);
    var pinchThreshold = 3.5; // Trigger distance

    // DEBUG: Print distance to Logger so you can see it changing!
    // print("Distance: " + distance.toFixed(2)); 

    if (distance < pinchThreshold) {
        // [HOLDING]
        if (!isPinching) {
            print("Action: PINCHED! Spawning Star.");
            isPinching = true;
            spawnStar(indexPos); 
        }
        
        // Stick star to finger
        if (currentStar) {
            currentStar.getTransform().setWorldPosition(indexPos);
        }

    } else {
        // [RELEASED]
        if (isPinching) {
            print("Action: RELEASED! Launching Star."); // <--- LOOK FOR THIS
            isPinching = false;
            launchStar(); 
        }
    }
});

function spawnStar(pos) {
    if (!script.starPrefab || currentStar) return;
    currentStar = script.starPrefab.instantiate(script.getSceneObject().getParent());
    currentStar.getTransform().setWorldPosition(pos);
    
    var pb = currentStar.getComponent("Physics.BodyComponent");
    if (pb) pb.enabled = false; // Turn OFF physics to hold it
}

function launchStar() {
    if (currentStar) {
        var pb = currentStar.getComponent("Physics.BodyComponent");
        if (pb) {
            print("Physics: ON. Adding Force...");
            pb.enabled = true; // Turn ON physics
            
            // Aim exactly where the Camera is looking
            var cam = global.scene.getSceneObjectByName("Camera Object");
            var dir = vec3.forward(); // Default
            
            if (cam) {
                dir = cam.getTransform().forward;
            } else {
                print("Warning: Camera Object not found! Shooting default forward.");
            }
            
            // SHOOT
            pb.addForce(dir.uniformScale(script.launchSpeed), 1); 
        }
        currentStar = null; 
    }
}