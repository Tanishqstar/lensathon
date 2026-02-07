// @input Asset.Material hitMaterial (Optional: flash color on hit)

script.createEvent("PhysicsContactStartEvent").bind(function(eventData) {
    var hitObject = eventData.otherObject;
    
    // Check if we hit a Cloud
    if (hitObject.hasTag("Cloud")) {
        
        // 1. Add Score
        var managers = global.scene.findObjectsByName("GameManager");
        if (managers.length > 0) {
            managers[0].api.addScore();
        }

        // 2. Visual Feedback (Optional: Scale up cloud slightly)
        var cloudTransform = hitObject.getTransform();
        cloudTransform.setLocalScale(cloudTransform.getLocalScale().uniformScale(1.2));
        
        // 3. Destroy Star
        script.getSceneObject().destroy();
    }
});