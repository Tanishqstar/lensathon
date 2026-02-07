// @input Component.Text3D scoreText

var score = 0;

script.api.addScore = function() {
    score += 1;
    if(script.scoreText) {
        script.scoreText.text = "Stars Caught: " + score;
    } else {
        print("Score: " + score);
    }
}