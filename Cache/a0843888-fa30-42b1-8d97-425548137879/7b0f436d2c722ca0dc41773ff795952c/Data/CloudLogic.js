// @input float speed = 2.0

var transform = script.getSceneObject().getTransform();
var startPos = null;

script.createEvent("OnStartEvent").bind(function() {
    startPos = transform.getLocalPosition();
});

script.createEvent("UpdateEvent").bind(function() {
    if (!startPos) return;
    
    // Simple Sine Wave Animation
    var offset = Math.sin(getTime() * script.speed) * 5.0;
    
    transform.setLocalPosition(new vec3(startPos.x, startPos.y + offset, startPos.z));
});