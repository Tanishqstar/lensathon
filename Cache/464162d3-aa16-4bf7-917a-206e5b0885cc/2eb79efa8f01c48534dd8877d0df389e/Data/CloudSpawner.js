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
    if (!script.cloudPrefab) {
        print("Error: Drag CloudPrefab into the script!");
        return;
    }

    // A. Instantiate
    var newCloud = script.cloudPrefab.instantiate(script.getSceneObject().getParent());
    
    // B. Calculate Random Position (Upper Hemisphere)
    var x = (Math.random() * 2) - 1;     // -1 to 1
    var y = (Math.random() * 0.5) + 0.2; // Keep above eye level
    var z = (Math.random() * 2) - 1;     // -1 to 1
    
    // FIX: Use 'new vec3' instead of 'vec3.zero()' to avoid errors
    var dir = new vec3(x, y, z).normalize();
    var spawnPos = dir.uniformScale(script.spawnRadius);
    
    // C. Set Position
    newCloud.getTransform().setWorldPosition(spawnPos);
    
    // D. Make Cloud look at user (0,0,0)
    // FIX: Explicitly create the vector to prevent "not a function" error
    var centerPos = new vec3(0, 0, 0);
    newCloud.getTransform().lookAt(centerPos);
}