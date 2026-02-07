// @input Asset.Material hitMaterial

var physicsBody = script.getSceneObject().getComponent("Physics.BodyComponent");

if (physicsBody) {
    physicsBody.onCollisionEnter.add(function(eventData) {
        
        var hitObject = eventData.collision.getSceneObject();
        
        if (hitObject) {
            // Check if object is a Cloud (by Name)
            // Works for "Cloud", "Cloud(Clone)", "CloudPrefab", etc.
            if (hitObject.name.indexOf("Cloud") !== -1) {
                
                // 1. Find Game Manager & Add Score
                var managers = global.scene.findObjectsByName("Manager"); // Or "GameManager"
                if (managers.length === 0) managers = global.scene.findObjectsByName("GameManager");
                
                if (managers.length > 0) {
                     var allScripts = managers[0].getComponents("Component.ScriptComponent");
                     for(var i=0; i<allScripts.length; i++){
                         if(allScripts[i].api.addScore){
                             allScripts[i].api.addScore();
                             break;
                         }
                     }
                }

                // 2. Destroy Star (and Cloud if you want)
                script.getSceneObject().destroy();
                // hitObject.destroy(); // Uncomment to destroy the cloud too!
            }
        }
    });
}