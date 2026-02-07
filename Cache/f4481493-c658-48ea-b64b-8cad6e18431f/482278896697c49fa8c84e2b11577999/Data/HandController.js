// @input SceneObject indexObject {"label": "MyIndexTip"}
// @input SceneObject thumbObject {"label": "MyThumbTip"}
// @input Asset.ObjectPrefab starPrefab
// @input float launchSpeed = 8000.0

var visualStar = null; // The one you hold
var isPinching = false;

script.createEvent("UpdateEvent").bind(function() {
    // 1. Safety Check
    if (!script.indexObject || !script.thumbObject) return;

    var indexPos = script.indexObject.getTransform().getWorldPosition();
    var thumbPos = script.thumbObject.getTransform().getWorldPosition();
    
    // 2. CHECK PINCH
    var distance = indexPos.distance(thumbPos);
    var pinchThreshold = 3.5; 

    if (distance < pinchThreshold) {
        // --- [HOLDING STATE] ---
        if (!isPinching) {
            isPinching = true;
            spawnVisualStar(indexPos); 
        }
        
        // Move the visual star with your hand
        if (visualStar) {
            visualStar.getTransform().setWorldPosition(indexPos);
        }

    } else {
        // --- [RELEASE STATE] ---
        if (isPinching) {
            isPinching = false;
            
            // 1. Get position before destroying
            var launchPos = indexPos;
            if (visualStar) {
                launchPos = visualStar.getTransform().getWorldPosition();
                visualStar.destroy(); // Destroy the held star
                visualStar = null;
            }

            // 2. Spawn the REAL projectile and shoot it
            shootProjectile(launchPos);
        }
    }
});

// Creates a star that is JUST visual (No Physics issues)
function spawnVisualStar(pos) {
    if (!script.starPrefab) return;
    visualStar = script.starPrefab.instantiate(script.getSceneObject().getParent());
    visualStar.getTransform().setWorldPosition(pos);
    
    // Disable Physics completely so it doesn't fight us
    var pb = visualStar.getComponent("Physics.BodyComponent");
    if (pb) pb.enabled = false; 
}

// Spawns a FRESH star and shoots it immediately
function shootProjectile(startPos) {
    if (!script.starPrefab) return;

    print("BOOM! Shot fired."); // Look for this in Logger

    var projectile = script.starPrefab.instantiate(script.getSceneObject().getParent());
    projectile.getTransform().setWorldPosition(startPos);
    
    var pb = projectile.getComponent("Physics.BodyComponent");
    if (pb) {
        pb.enabled = true; // Ensure Physics is ON
        pb.dynamic = true; 

        // AIMING: Shoot where you look (Camera Forward)
        var cam = global.scene.getSceneObjectByName("Camera Object");
        var dir = vec3.forward();
        
        if (cam) {
            dir = cam.getTransform().forward;
        }

        // FIRE!
        pb.addForce(dir.uniformScale(script.launchSpeed), 1); // 1 = Impulse Mode
    }
}