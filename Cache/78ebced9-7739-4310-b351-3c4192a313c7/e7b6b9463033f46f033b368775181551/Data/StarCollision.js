// @input Asset.Material hitMaterial

// FIX: Use "PhysicsCollisionEnterEvent" instead of "CollisionEnterEvent"
script.createEvent("PhysicsCollisionEnterEvent").bind(function(eventData) {
    
    // 1. Get the object we hit
    var hitObject = eventData.collision.getSceneObject();
    
    if (hitObject) {
        // Debug print to see what we are hitting
        print("Collision with: " + hitObject.name);

        // 2. Check if it's a Cloud
        // We check if the name includes "Cloud" (e.g., Cloud_1, Cloud_2)
        if (hitObject.name.indexOf("Cloud") !== -1) {
            
            // 3. Find GameManager and Add Score
            // We search for the object named exactly "GameManager"
            var gameManagerObj = global.scene.getSceneObjectByName("GameManager");
            
            if (gameManagerObj) {
                // Get the script component attached to it
                var scriptComponent = gameManagerObj.getComponent("Component.ScriptComponent");
                
                // Call the API function we wrote in GameManager.js
                if (scriptComponent && scriptComponent.api.addScore) {
                    scriptComponent.api.addScore();
                } else {
                    print("Error: Could not find addScore function on GameManager");
                }
            } else {
                print("Error: Could not find GameManager object");
            }

            // 4. Destroy the Star (so it doesn't hit twice)
            script.getSceneObject().destroy();
        }
    }
});