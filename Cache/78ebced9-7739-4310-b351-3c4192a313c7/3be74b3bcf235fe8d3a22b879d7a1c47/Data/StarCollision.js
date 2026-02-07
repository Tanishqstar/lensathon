// @input Component.Interactor handInteractor {"label": "Right Hand Interactor"}
// @input Asset.ObjectPrefab starPrefab
// @input SceneObject targetCloud {"label": "Target Cloud (Cloud_1)"}
// @input float launchSpeed = 2500.0

var currentStar = null;

if (!script.handInteractor) {
    print("ERROR: Please drag 'Right Hand Ray Interactor' from SIK into the script!");
} else {
    // 1. PINCH START (Close Hand) -> Spawn & Hold
    script.handInteractor.onSelectStart.add(function() {
        spawnStar();
    });

    // 2. PINCH END (Open Hand) -> Launch
    script.handInteractor.onSelectEnd.add(function() {
        launchStar();
    });
}

function spawnStar() {
    if (!script.starPrefab) return;
    
    // Don't spawn if we already hold one
    if (currentStar) return;

    // Instantiate
    currentStar = script.starPrefab.instantiate(script.getSceneObject().getParent());
    
    // Disable Physics while holding (so it doesn't fall)
    var pb = currentStar.getComponent("Physics.BodyComponent");
    if (pb) pb.enabled = false;

    // Parent it to the Interactor (The Hand) so it moves with you
    // We use the interactor's scene object as parent
    var handObj = script.handInteractor.getSceneObject();
    currentStar.setParent(handObj);
    currentStar.getTransform().setLocalPosition(vec3.zero()); // Center in hand
}

function launchStar() {
    if (currentStar) {
        // Detach from hand (Parent to World)
        // We set parent to null (or World Root) to make it independent
        currentStar.setParent(null);

        var pb = currentStar.getComponent("Physics.BodyComponent");
        if (pb) {
            pb.enabled = true; // Re-enable Physics
            
            // 1. Calculate Direction to Cloud
            if (script.targetCloud) {
                var starPos = currentStar.getTransform().getWorldPosition();
                var cloudPos = script.targetCloud.getTransform().getWorldPosition();
                
                // Vector Math: (Target - Start).normalized
                var direction = cloudPos.sub(starPos).normalize();
                
                // 2. Apply Force
                var force = direction.uniformScale(script.launchSpeed);
                pb.addForce(force, 1); // Mode 1 = Impulse
                
            } else {
                // Fallback: Shoot forward if no cloud assigned
                var fwd = script.handInteractor.getSceneObject().getTransform().forward;
                pb.addForce(fwd.uniformScale(script.launchSpeed), 1);
            }
        }
        
        // Reset variable so we can spawn a new one later
        currentStar = null;
    }
}