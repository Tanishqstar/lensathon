// @input float speed = 2.0

var transform = script.getSceneObject().getTransform();
var startPos = null;

// Fix "Component not awake": Wait for Start Event to get position
script.createEvent("OnStartEvent").bind(function() {
    startPos = transform.getLocalPosition();
});

script.createEvent("UpdateEvent").bind(function() {
    // Only run if we have a start position
    if (!startPos) return;
    
    // Simple Bobbing Math
    var offset = Math.sin(getTime() * script.speed) * 5.0;
    
    // Apply new position
    transform.setLocalPosition(new vec3(startPos.x, startPos.y + offset, startPos.z));
});