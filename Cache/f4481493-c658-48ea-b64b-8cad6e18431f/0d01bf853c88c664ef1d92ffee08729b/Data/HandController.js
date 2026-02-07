// @input SceneObject indexObject {"label": "MyIndexTip Object"}
// @input SceneObject thumbObject {"label": "MyThumbTip Object"}
// @input Asset.ObjectPrefab starPrefab
// @input float launchSpeed = 2500.0

var currentStar = null;
var isPinching = false;

script.createEvent("UpdateEvent").bind(function() {
    // 1. Safety Check
    if (!script.indexObject || !script.thumbObject) {
        print("Error: Drag 'MyIndexTip' and 'MyThumbTip' into the script slots!");
        return;
    }

    // 2. GET POSITIONS DIRECTLY
    // We rely on the Hand Tracker component to move these objects for us.
    var indexPos = script.indexObject.getTransform().getWorldPosition();
    var thumbPos = script.thumbObject.getTransform().getWorldPosition();

    // Safety: If position is 0,0,0, the hand isn't tracked yet
    if (indexPos.length < 0.1) return;

    // 3. MEASURE PINCH (Distance in cm)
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
    
    // Disable physics while holding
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