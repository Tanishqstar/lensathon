// @input Asset.Material hitMaterial

// CORRECT EVENT NAME: "CollisionEnterEvent"
script.createEvent("CollisionEnterEvent").bind(function(eventData) {
    
    // access the object we hit via eventData.collision
    var hitObject = eventData.collision.getSceneObject();
    
    if (hitObject) {
        print("Hit: " + hitObject.name);

        // Check if the name contains "Cloud" (Safer than tags for a quick hackathon)
        if (hitObject.name.indexOf("Cloud") !== -1) {
            
            // 1. Add Score
            // We search for the GameManager object in the scene
            var gameManagerObj = global.scene.getSceneObjectByName("GameManager");
            
            if (gameManagerObj) {
                // We need to access the script component on the GameManager
                var scriptComponent = gameManagerObj.getComponent("Component.ScriptComponent");
                if (scriptComponent && scriptComponent.api.addScore) {
                    scriptComponent.api.addScore();
                }
            }

            // 2. Visual Feedback (Optional: Destroy cloud or change color)
            // For now, let's just destroy the Star so it doesn't bounce around forever
            script.getSceneObject().destroy();
        }
    }
});