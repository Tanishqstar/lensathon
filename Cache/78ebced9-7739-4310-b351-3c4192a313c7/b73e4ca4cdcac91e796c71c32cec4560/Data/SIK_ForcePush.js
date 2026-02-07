// @input SceneObject interactorObj {"label": "Right Hand Interactor"}
// @input Asset.ObjectPrefab starPrefab
// @input SceneObject targetCloud
// @input float launchSpeed = 2500.0

var eventSource = null;
var currentStar = null;

// --- DEEP SEARCH TO FIND THE EVENT ---
if (script.interactorObj) {
    var scripts = script.interactorObj.getComponents("Component.ScriptComponent");
    
    for (var i = 0; i < scripts.length; i++) {
        var api = scripts[i].api;
        if (!api) continue;

        // Path 1: Event is directly on the API (Older SIK)
        if (api.onSelectStart) {
            eventSource = api;
            print("Connected via Path 1");
            break;
        }
        
        // Path 2: Event is inside .interactor (Newer SIK)
        if (api.interactor && api.interactor.onSelectStart) {
            eventSource = api.interactor;
            print("Connected via Path 2");
            break;
        }

        // Path 3: Event is inside .inputType (Some SIK versions)
        if (api.inputType && api.inputType.onSelectStart) {
            eventSource = api.inputType;
            print("Connected via Path 3");
            break;
        }
    }
}

if (!eventSource) {
    print("STILL ERROR? Try this: Drag the 'Core' object into the slot instead.");
} else {
    // --- SUCCESS: BIND EVENTS ---
    print("SUCCESS: Connected to SIK!");

    eventSource.onSelectStart.add(function() {
        spawnStar();
    });

    eventSource.onSelectEnd.add(function() {
        launchStar();
    });
}

function spawnStar() {
    if (!script.starPrefab || currentStar) return;
    
    currentStar = script.starPrefab.instantiate(script.getSceneObject());
    
    // Parent to Hand so it follows
    currentStar.setParent(script.interactorObj);
    currentStar.getTransform().setLocalPosition(vec3.zero()); 
    
    var pb = currentStar.getComponent("Physics.BodyComponent");
    if (pb) pb.enabled = false;
}

function launchStar() {
    if (currentStar) {
        currentStar.setParent(null); 
        
        var pb = currentStar.getComponent("Physics.BodyComponent");
        if (pb) {
            pb.enabled = true; 
            
            var startPos = currentStar.getTransform().getWorldPosition();
            var targetPos = vec3.zero();

            if (script.targetCloud) {
                targetPos = script.targetCloud.getTransform().getWorldPosition();
            } else {
                // Fallback Forward
                var fwd = script.interactorObj.getTransform().forward;
                targetPos = startPos.add(fwd.uniformScale(200.0));
            }
            
            var dir = targetPos.sub(startPos).normalize();
            pb.addForce(dir.uniformScale(script.launchSpeed), 1); 
        }
        currentStar = null;
    }
}