// @input SceneObject interactorObj {"label": "Right Hand Interactor Object"}
// @input Asset.ObjectPrefab starPrefab
// @input SceneObject targetCloud
// @input float launchSpeed = 2500.0

var myInteractor = null;
var currentStar = null;

// --- AUTO-FINDER v2 (More Robust) ---
if (script.interactorObj) {
    var allComponents = script.interactorObj.getComponents("Component");
    
    for(var i=0; i<allComponents.length; i++){
        var c = allComponents[i];
        
        // CHECK 1: Is the event directly on the component?
        if(c.onSelectStart){
            myInteractor = c;
            break;
        }
        
        // CHECK 2: Is the event inside the .api? (This fixes your error)
        if(c.api && c.api.onSelectStart){
            myInteractor = c.api;
            break;
        }
    }
}

if (!myInteractor) {
    print("CRITICAL ERROR: Could not find 'onSelectStart'. Ensure SIK is loaded.");
} else {
    // --- BIND EVENTS ---
    print("SUCCESS: Connected to SIK Interactor!");
    
    myInteractor.onSelectStart.add(function() {
        spawnStar();
    });

    myInteractor.onSelectEnd.add(function() {
        launchStar();
    });
}

function spawnStar() {
    if (!script.starPrefab || currentStar) return;
    
    // Instantiate Star
    currentStar = script.starPrefab.instantiate(script.getSceneObject());
    
    // Move to Hand Position
    var handPos = script.interactorObj.getTransform().getWorldPosition();
    currentStar.getTransform().setWorldPosition(handPos);
    
    // Parent to Hand so it follows you
    currentStar.setParent(script.interactorObj);
    currentStar.getTransform().setLocalPosition(vec3.zero()); 
    
    // Disable Physics while holding
    var pb = currentStar.getComponent("Physics.BodyComponent");
    if (pb) pb.enabled = false;
}

function launchStar() {
    if (currentStar) {
        // Detach from hand
        currentStar.setParent(null); 
        
        var pb = currentStar.getComponent("Physics.BodyComponent");
        if (pb) {
            pb.enabled = true; // Re-enable Physics
            
            // 1. Calculate Start Position
            var startPos = currentStar.getTransform().getWorldPosition();
            var targetPos = vec3.zero();

            // 2. Determine Target
            if (script.targetCloud) {
                targetPos = script.targetCloud.getTransform().getWorldPosition();
            } else {
                // Fallback: If no cloud assigned, shoot 2 meters forward
                var forward = script.interactorObj.getTransform().forward;
                targetPos = startPos.add(forward.uniformScale(200.0));
            }
            
            // 3. Calculate Force Vector
            var dir = targetPos.sub(startPos).normalize();
            var force = dir.uniformScale(script.launchSpeed);
            
            pb.addForce(force, 1); // Impulse Mode
        }
        
        currentStar = null;
    }
}