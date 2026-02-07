// @input Asset.ObjectPrefab cloudPrefab
// @input float spawnRadius = 200.0
// @input float spawnTimer = 3.0

var timer = 0;

script.createEvent("UpdateEvent").bind(function() {
    // 1. Count down
    timer += getDeltaTime();
    
    // 2. Spawn time!
    if (timer >= script.spawnTimer) {
        spawnCloud();
        timer = 0;
    }
});

function spawnCloud() {
    if (!script.cloudPrefab) return;

    // A. Instantiate
    var newCloud = script.cloudPrefab.instantiate(script.getSceneObject().getParent());
    
    // B. Calculate Random Position (Upper Hemisphere)
    var x = (Math.random() * 2) - 1;     // -1 to 1
    var y = (Math.random() * 0.5) + 0.2; // 0.2 to 0.7 (Keep it above eye level)
    var z = (Math.random() * 2) - 1;     // -1 to 1
    
    var dir = new vec3(x, y, z).normalize();
    var spawnPos = dir.uniformScale(script.spawnRadius);
    
    // C. Set Position (Relative to Camera/World Center)
    newCloud.getTransform().setWorldPosition(spawnPos);
    
    // D. Make Cloud look at user (Billboard effect)
    newCloud.getTransform().lookAt(vec3.zero());
}