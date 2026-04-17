const board = document.querySelector('.board');
const startButton = document.querySelector('.btn-start');
const modal = document.querySelector('.modal');
const startGameModal = document.querySelector('.start-game');
const gameOverModal = document.querySelector('.game-over');
const restartButton = document.querySelector('.btn-restart');

const highScoreElement = document.querySelector('#high-score');
const scoreElement = document.querySelector('#score');
const timeElement = document.querySelector('#time');

const blockHeight = 30;
const blockWidth = 30;

let highScore = localStorage.getItem("highScore") || 0;
let score = 0;
let time = "00:00";

let touchStartX = 0;
let touchStartY = 0;

highScoreElement.textContent = `${highScore}`;

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);
let intervalId = null;
let timeIntervalId = null;

let food = {x:Math.floor(Math.random() * rows), y: Math.floor(Math.random() * cols)};

const blocks = [];
let snake = [{
    x: 1, y: 3
}];

let direction = 'down';

for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
        const block = document.createElement('div');
        block.classList.add('block');
        // block.textContent = `${row}, ${col}`;
        board.appendChild(block);
        blocks[`${row},${col}`] = block;
    }
}

function render() {

    let head = null;

    blocks[`${food.x},${food.y}`].classList.add("food");

    if(direction === "left"){
        head = {x: snake[0].x, y: snake[0].y - 1}
    }
    else if(direction === "right"){
        head = {x: snake[0].x, y: snake[0].y + 1}
    }
    else if(direction === "down"){
        head = {x: snake[0].x+1, y: snake[0].y}
    }
    else if(direction === "up"){
        head = {x: snake[0].x- 1, y: snake[0].y}
    }

    // Wall collision logic
    if(head.x <0 || head.x >=rows || head.y < 0 ||head.y >= cols){
        // alert("Game Over");
        clearInterval(intervalId);
        modal.style.display = "flex";
            startGameModal.style.display = "none";
            gameOverModal.style.display = "flex";  
        return;
    }

    const selfCollision = snake.some(segment => segment.x === head.x && segment.y === head.y);

    if(selfCollision){
        clearInterval(intervalId);
        modal.style.display = "flex";
        startGameModal.style.display = "none";
        gameOverModal.style.display = "flex";
        return;
    }


    // food consume logic
    if(head.x === food.x && head.y === food.y){
        blocks[`${food.x},${food.y}`].classList.remove("food");
        food = {x:Math.floor(Math.random() * rows), y: Math.floor(Math.random() * cols)};
        blocks[`${food.x},${food.y}`].classList.add("food");
        snake.unshift(head);
        score += 10;
        scoreElement.textContent = `${score}`;

        if(score > highScore){
            highScore = score;
            localStorage.setItem("highScore", highScore.toString());
            highScoreElement.textContent = `${highScore}`;
        }
        else{
            highScoreElement.textContent = `${highScore}`;
        }   
        

    }

    snake.forEach(segment => {
        blocks[`${segment.x},${segment.y}`].classList.remove("fill");
    })
    snake.unshift(head);
    snake.pop();

    snake.forEach(segment => {
        blocks[`${segment.x},${segment.y}`].classList.add("fill");
    
    })
}



startButton.addEventListener("click", () => {
    modal.style.display = "none";
    intervalId = setInterval(() => {
        render();
    },200)
    timeIntervalId = setInterval(() => {
        let [min, sec] = time.split(":").map(Number);

        if(sec === 59){
            min += 1;
            sec = 0;

        }
        else{
            sec += 1;
        }
        time = `${min} : ${sec}`;
        timeElement.textContent = time;
    }, 1000)
})

restartButton.addEventListener("click", restartGame)

function restartGame(){
    blocks[`${food.x},${food.y}`].classList.remove("food");
    snake.forEach(segment => {
        blocks[`${segment.x},${segment.y}`].classList.remove("fill");
    })

    modal.style.display = "none";
    score = 0;
    time = "00:00";

    scoreElement.textContent = score;
    timeElement.textContent = time;
    highScoreElement.textContent = highScore;

    scoreElement.textContent = `Score: ${score}`;
    direction = "down";
    snake = [{
        x: 1, y: 3
    }];
    food = {x:Math.floor(Math.random() * rows), y: Math.floor(Math.random() * cols)};
    intervalId = setInterval(() => {
        render();
    },200)
    
}


addEventListener("keydown", (event) => {
     if(event.key === "ArrowUp" && direction !== "down"){
        direction = "up";
     }
     else if(event.key === "ArrowDown" && direction !== "up"){
        direction = "down";
     }
        else if(event.key === "ArrowLeft" && direction !== "right"){ 
        direction = "left";
     }
        else if(event.key === "ArrowRight" && direction !== "left"){
        direction = "right";
    }
})



addEventListener("touchstart", (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
})

addEventListener("touchend", (e) => {
    let touchEndX = e.changedTouches[0].clientX;
    let touchEndY = e.changedTouches[0].clientY;

    let diffX = touchEndX - touchStartX; // horizontal difference
    let diffY = touchEndY - touchStartY; // vertical difference

    // Kaunsa difference zyada bada hai — horizontal ya vertical?
    if(Math.abs(diffX) > Math.abs(diffY)){
        // Horizontal swipe hua
        if(diffX > 0 && direction !== "left"){
            direction = "right";
        } else if(diffX < 0 && direction !== "right"){
            direction = "left";
        }
    } else {
        // Vertical swipe hua
        if(diffY > 0 && direction !== "up"){
            direction = "down";
        } else if(diffY < 0 && direction !== "down"){
            direction = "up";
        }
    }
})

addEventListener("touchmove", (e) => {
    e.preventDefault();
}, { passive: false })