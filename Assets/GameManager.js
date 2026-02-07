// @input Component.Text3D scoreText

var score = 0;

script.api.addScore = function() {
    score++;
    if(script.scoreText) {
        script.scoreText.text = "Stars: " + score;
    }
    print("Score: " + score);
};