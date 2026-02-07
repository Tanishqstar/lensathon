// @input float speed = 1.5
// @input float range = 5.0

var transform = script.getSceneObject().getTransform();
var startPos = transform.getLocalPosition();

// Set a specific tag so the Star knows what it hit
script.getSceneObject().addTag("Cloud");

script.createEvent("UpdateEvent").bind(function() {
    // Gentle floating motion
    var newY = startPos.y + Math.sin(getTime() * script.speed) * (script.range * 0.01);
    transform.setLocalPosition(new vec3(startPos.x, newY, startPos.z));
});