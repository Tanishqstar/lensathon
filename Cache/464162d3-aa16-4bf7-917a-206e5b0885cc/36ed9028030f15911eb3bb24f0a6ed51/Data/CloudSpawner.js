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

    // 1. Instantiate
    var newCloud = script.cloudPrefab.instantiate(script.getSceneObject().getParent());
    
    // 2. Random Position (Upper Hemisphere)
    var x = (Math.random() * 2) - 1;
    var y = (Math.random() * 0.5) + 0.2; 
    var z = (Math.random() * 2) - 1;
    
    // Create vector manually
    var dir = new vec3(x, y, z).normalize();
    var spawnPos = dir.uniformScale(script.spawnRadius);
    
    // 3. Set Position
    var trans = newCloud.getTransform();
    trans.setWorldPosition(spawnPos);
    
    // 4. MANUAL LOOK AT (The Fix)
    // We calculate the direction from Cloud -> Center
    var center = new vec3(0, 0, 0);
    var forward = center.sub(spawnPos).normalize();
    var up = new vec3(0, 1, 0);
    
    // Create rotation from forward and up vectors
    var rot = quat.lookAt(forward, up);
    trans.setWorldRotation(rot);
}