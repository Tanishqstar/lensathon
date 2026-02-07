// @input SceneObject indexTipObj {"label": "Index Tip (Joint 8)"}
// @input SceneObject thumbTipObj {"label": "Thumb Tip (Joint 4)"}
// @input Asset.ObjectPrefab starPrefab
// @input float launchSpeed = 2500.0

var currentStar = null;
var isPinching = false;

script.createEvent("UpdateEvent").bind(function() {
    // 1. Safety Check: Do we have the joints?
    if (!script.indexTipObj || !script.thumbTipObj) {
        print("Error: Drag Index Tip and Thumb Tip objects into the script!");
        return;
    }

    // 2. GET POSITIONS DIRECTLY
    // We stop using the broken API and just ask the objects "Where are you?"
    var indexPos = script.indexTipObj.getTransform().getWorldPosition();
    var thumbPos = script.thumbTipObj.getTransform().getWorldPosition();

    // 3. MEASURE PINCH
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

function spawnStar(pos) {
    if (!script.starPrefab || currentStar) return;

    currentStar = script.starPrefab.instantiate(script.getSceneObject().getParent());
    currentStar.getTransform().setWorldPosition(pos);
    
    // Disable physics
    var pb = currentStar.getComponent("Physics.BodyComponent");
    if (pb) pb.enabled = false;
}

function launchStar() {
    if (currentStar) {
        var pb = currentStar.getComponent("Physics.BodyComponent");
        if (pb) {
            pb.enabled = true; // Physics On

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