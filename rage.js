const canvas = document.getElementById("gamewindow");
const ctx = canvas.getContext("2d");

// Player properties
let player = {
    height: 50,
    width: 50,
    x: canvas.width / 2 - 25,
    y: canvas.height / 1 - 150,
};
let camera = {
    x: 0,
    y: 0,
    speed: 0.5,
};

// Variballs
const Jumpstrength = 10; // How High it jump
let Playerspeed = 1.2; // How fast it is
let friction = 0.9;    // The friction That the player has
let onground = false;    // If the player is on ground or not
let MAxAirSpeed = 10;    // The maxium speed the player can have in the air
let VelX = 0;
let VelY = 0;
let gravity = 0.5;
let score = 0;
let highscore = 0;
// keys
let keys = {};
document.addEventListener("keydown", e => { keys[e.key] = true; });
document.addEventListener("keyup", e => { keys[e.key] = false; });
//map
// Platforms
let platforms = [
    //normal
    { x: 340, y: 780, width: 600, height: 20, friction: 0.9, color: "black" , gravity: 0.5},
    { x: 940, y: 510, width: 500, height: 290, friction: 0.9, color: "black", gravity: 0.5 },
    { x: 500, y: 600, width: 60, height: 60, friction: 0.9, color: "black", gravity: 0.5 },
    //jumpy
    { x: 750, y: 760, width: 190, height: 20, friction: 0.9, color: "green", onTouch: () => { VelY -= 5 } , gravity: 0.5},



    //glidy
    { x: 10, y: 400, width: 190, height: 20, friction: 1, color: "lightblue" , gravity: 0.5},
    { x: 200, y: 500, width: 190, height: 20, friction: 1, color: "lightblue" , gravity: 0.5},

    // gravity
    { x: 600, y:-100, width: 190, height: 20, friction: 1, color: "blue", gravity: 0.1},











    
];
function drawScore() {
    score = Math.max(0, Math.floor((-player.y + 730) / 100));

    ctx.fillStyle = "gold"
    ctx.font = "70px sans";
    ctx.textAlign = "center";
    ctx.fillText(highscore + "m", canvas.width/2, 60);
    ctx.font = "40px sans";
    ctx.fillStyle = "black"
    ctx.fillText(score + "m", canvas.width/2, 110);
}
function UpdateCam() {

    let TarY = player.y - canvas.height / 2 + player.height / 2;

    camera.y += (TarY - camera.y) * camera.speed;
    if (camera.y + canvas.height > canvas.height) {
        camera.y = 0;
    };
};





function gameloop() {
    // Clears the Canvas
    
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Score
    if(score > highscore) { highscore = score}
    // Keys
    if (keys["w"] && onground) { VelY -= Jumpstrength; onground = false; };
    if (keys["a"]) VelX -= Playerspeed;
    if (keys["d"]) VelX += Playerspeed;
    // Gravity
    player.y += VelY;
    VelY += gravity;
    player.x += VelX;


    onground = false;

    for (let plat of platforms) {

        
        const iscolliding = player.x + player.width > plat.x && player.x < plat.x + plat.width &&
            player.y + player.height > plat.y && player.y + player.height - VelY <= plat.y;
        const sidecolliding = player.y + player.height > plat.y && player.y < plat.y + plat.height;


        

        if (iscolliding) {
            player.y = plat.y - player.height;


        
            VelY = 0;
            onground = true;
            friction = plat.friction
            gravity = plat.gravity

            if (plat.onTouch) plat.onTouch();
        }
        if (sidecolliding) {
            if (VelX > 0 && player.x + player.width > plat.x && player.x < plat.x) {player.x = plat.x - player.width; VelX = 0;
        }
        else if (VelX < 0 && player.x < plat.x + plat.width && player.x + player.width > plat.x + plat.width) {player.x = plat.x + plat.width; VelX = 0;}}
    };

    if (onground) {
        VelX *= friction;
        if (Math.abs(VelX) < 0.05) VelX = 0;
    } else {
        if (VelX > MAxAirSpeed) VelX = MAxAirSpeed;
        if (VelX < -MAxAirSpeed) VelX = -MAxAirSpeed;
    }


    console.log(player.x, player.y)

    // Drawing
    UpdateCam();
    // player
    ctx.fillStyle = "red"
    ctx.fillRect(player.x, player.y - camera.y, player.height, player.width);
    // platforms
    for (let plat of platforms) {
        ctx.fillStyle = plat.color;
        ctx.fillRect(plat.x, plat.y - camera.y, plat.width, plat.height);
    }
    drawScore();

}
setInterval(gameloop, 1000/60);
gameloop();
