// @input SceneObject interactorObj {"label": "Right Hand Interactor Object"}
// @input Asset.ObjectPrefab starPrefab
// @input SceneObject targetCloud
// @input float launchSpeed = 2500.0

var myInteractor = null;
var currentStar = null;

// --- AUTO-FINDER CODE ---
if (script.interactorObj) {
    // We get ALL components on the object you dragged in
    var allComponents = script.interactorObj.getComponents("Component");
    
    // We loop through them to find the one that handles "Select" (Pinch)
    for(var i=0; i<allComponents.length; i++){
        var c = allComponents[i];
        // If this component has "onSelectStart", it's the one we want!
        if(c.onSelectStart && c.onSelectEnd){
            myInteractor = c;
            print("SUCCESS: Connected to SIK Interactor!");
            break;
        }
    }
}

if (!myInteractor) {
    print("ERROR: Could not find Interactor. Drag 'Right Hand Ray Interactor' into the script.");
} else {
    // --- BIND EVENTS ---
    // 1. Pinch (Close Hand) -> Spawn
    myInteractor.onSelectStart.add(function() {
        spawnStar();
    });

    // 2. Release (Open Hand) -> Launch
    myInteractor.onSelectEnd.add(function() {
        launchStar();
    });
}

function spawnStar() {
    if (!script.starPrefab || currentStar) return;
    
    // Spawn Star
    // We use the GameManager as the temporary owner
    currentStar = script.starPrefab.instantiate(script.getSceneObject());
    
    // Move it to the hand immediately
    var handPos = script.interactorObj.getTransform().getWorldPosition();
    currentStar.getTransform().setWorldPosition(handPos);
    
    // Parent it to the Hand Object so it follows your movement
    currentStar.setParent(script.interactorObj);
    currentStar.getTransform().setLocalPosition(new vec3(0, 0, 0)); // Center in hand
    
    // Disable Physics while holding
    var pb = currentStar.getComponent("Physics.BodyComponent");
    if (pb) pb.enabled = false;
}

function launchStar() {
    if (currentStar) {
        // Detach from hand (Back to World Space)
        currentStar.setParent(null); 
        
        var pb = currentStar.getComponent("Physics.BodyComponent");
        if (pb) {
            pb.enabled = true; // Re-enable Physics
            
            // Calculate Direction
            var startPos = currentStar.getTransform().getWorldPosition();
            
            // Default target: Forward from hand
            var targetPos = startPos.add(script.interactorObj.getTransform().forward.uniformScale(100));
            
            // Override target: The Cloud
            if (script.targetCloud) {
                targetPos = script.targetCloud.getTransform().getWorldPosition();
            }
            
            // Vector Math
            var dir = targetPos.sub(startPos).normalize();
            var force = dir.uniformScale(script.launchSpeed);
            
            pb.addForce(force, 1); // Impulse Mode
        }
        
        currentStar = null;
    }
}