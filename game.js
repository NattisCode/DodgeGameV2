let canvas = document.getElementById("gameCanvas");
let ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// IMAGES
let playerImg = new Image();
playerImg.src = "images/player.png";

let enemyImg = new Image();
enemyImg.src = "images/enemy.png";

let bgImg = new Image();
bgImg.src = "images/bg.jpg";

// SOUNDS
let hitSound = new Audio("sounds/hit.wav");
let startSound = new Audio("sounds/start.wav");

// GAME STATE
let player, obstacles, score;
let left=false, right=false;
let running = false;
let paused = false;
let speedMultiplier = 1;
let spawnInterval;

// START GAME
function startGame(){

document.getElementById("menu").style.display = "none";

startSound.play();

player = {
x: canvas.width/2 - 30,
y: canvas.height - 120,
size: 70,
speed: 8
};

obstacles = [];
score = 0;
running = true;
speedMultiplier = 1;

// SPAWN LOOP (fixed so it doesn’t stack)
spawnInterval = setInterval(()=>{
if(!running) return;

obstacles.push({
x: Math.random()*(canvas.width-70),
y: -70,
size: 70,
speed: (3 + Math.random()*3) * speedMultiplier
});

}, 800);

gameLoop();
}

// CONTROLS
document.addEventListener("keydown", e=>{
if(e.key==="ArrowLeft") left=true;
if(e.key==="ArrowRight") right=true;
if(e.key==="p") paused = !paused;
});

document.addEventListener("keyup", e=>{
if(e.key==="ArrowLeft") left=false;
if(e.key==="ArrowRight") right=false;
});

// TOUCH
canvas.addEventListener("touchstart", e=>{
if(e.touches[0].clientX < canvas.width/2) left=true;
else right=true;
});

canvas.addEventListener("touchend", ()=>{
left=false;
right=false;
});

// LOOP
function gameLoop(){

if(!running) return;

if(paused){
ctx.fillStyle="white";
ctx.font="40px Comic Sans MS";
ctx.fillText("PAUSED", canvas.width/2-80, canvas.height/2);
requestAnimationFrame(gameLoop);
return;
}

ctx.clearRect(0,0,canvas.width,canvas.height);

// BACKGROUND
if(bgImg.complete){
ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
}

// MOVE PLAYER
if(left && player.x > 0) player.x -= player.speed;
if(right && player.x < canvas.width - player.size) player.x += player.speed;

// DRAW PLAYER
if(playerImg.complete){
ctx.drawImage(playerImg, player.x, player.y, player.size, player.size);
}

// ENEMIES
obstacles.forEach(o=>{
o.y += o.speed;

if(enemyImg.complete){
ctx.drawImage(enemyImg, o.x, o.y, o.size, o.size);
}

// COLLISION
if(
player.x < o.x + o.size &&
player.x + player.size > o.x &&
player.y < o.y + o.size &&
player.y + player.size > o.y
){
hitSound.play();
explode(player.x, player.y);
running = false;

clearInterval(spawnInterval);

setTimeout(()=>{
alert("💀 Score: " + score);
location.reload();
}, 500);
}
});

// CLEAN UP
obstacles = obstacles.filter(o=>o.y < canvas.height);

// SCORE + DIFFICULTY
score++;
if(score % 300 === 0){
speedMultiplier += 0.2;
}

// DRAW SCORE
ctx.fillStyle="white";
ctx.font="20px Comic Sans MS";
ctx.fillText("Score: " + score, 20, 30);

requestAnimationFrame(gameLoop);
}

// EXPLOSION EFFECT
function explode(x,y){

for(let i=0;i<20;i++){
setTimeout(()=>{
ctx.fillStyle = "orange";
ctx.beginPath();
ctx.arc(
x + Math.random()*80,
y + Math.random()*80,
Math.random()*10,
0, Math.PI*2
);
ctx.fill();
}, i*20);
}
}
