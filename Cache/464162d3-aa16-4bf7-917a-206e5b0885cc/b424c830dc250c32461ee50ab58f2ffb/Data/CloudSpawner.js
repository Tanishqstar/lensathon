// @input Asset.ObjectPrefab cloudPrefab
// @input float spawnRadius = 200.0
// @input float spawnTimer = 3.0

var timer = 0;

script.createEvent("UpdateEvent").bind(function() {
    timer += getDeltaTime();
    
    if (timer >= script.spawnTimer) {
        spawnCloud();
        timer = 0;
    }
});

function spawnCloud() {
    if (!script.cloudPrefab) return;

    var newCloud = script.cloudPrefab.instantiate(script.getSceneObject().getParent());
    
    // Random Direction
    var x = (Math.random() * 2) - 1;
    var y = (Math.random() * 0.5) + 0.2;
    var z = (Math.random() * 2) - 1;
    
    var dir = new vec3(x, y, z).normalize();
    var spawnPos = dir.uniformScale(script.spawnRadius);
    
    // Set Position
    newCloud.getTransform().setWorldPosition(spawnPos);
    
    // FIX: Use lookAt directly on the transform, but add the "Up" vector (0,1,0)
    // If that fails, we manually calculate rotation.
    // Try this first:
    try {
        var center = new vec3(0, 0, 0);
        var up = new vec3(0, 1, 0);
        newCloud.getTransform().lookAt(center, up);
    } catch(e) {
        // Fallback if lookAt is strictly 1 arg or fails
        var center = new vec3(0, 0, 0);
        newCloud.getTransform().lookAt(center);
    }
}