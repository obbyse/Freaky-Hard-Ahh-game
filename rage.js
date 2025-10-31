const canvas = document.getElementById("gamewindow");
const ctx = canvas.getContext("2d");

// Player properties
let player = {
    height: 50,
    width: 50,
    x: canvas.width / 2 - 25,
    y: canvas.height - 150,
};

let camera = {
    x: 0,
    y: 0,
    speed: 0.5,
};

// Variables
const Jumpstrength = 10;
let Playerspeed = 1.2;
let friction = 0.9;
let onground = false;
let MAxAirSpeed = 10;
let VelX = 0;
let VelY = 0;
let bVely = 0;
let bVelx = 0;
let gravity = 0.5;
let score = 0;
let highscore = 0;
let cheat = false;

// Keys
let keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// Platform types
let Defaultplat = {
    width: 150,
    height: 30,
    color: "black",
    friction: 0.8,
    gravity: 0.5
};

let glidyplat = {
    color: "lightblue",
    friction: 1
};

let jumpyplat = {
    color: "green",
    onTouch: function () {
        if (!this.bounced && VelY > 0) {
            VelY = -Math.max(10, VelY * 1.2);
            this.bounced = true;
        }
    }
};

let lowgravplay = {
    color: "blue",
    onTouch: () => { VelY -= 5 },
    gravity: 0.1
};

// Platforms
let platforms = [
    { ...Defaultplat, x: 500, y: -1200, height: 1200, width: 30 },
    { ...Defaultplat, x: 470, y: 100, height: 30, width: 100 },
    { ...Defaultplat, x: 700, y: 0, height: 30, width: 100 },
    { ...Defaultplat, x: 350, y: -1200 },
    { ...Defaultplat, ...lowgravplay, x: 150, y: 150 },
    { ...Defaultplat, x: 340, y: 750, width: 50 },
    { ...Defaultplat, x: 340, y: 780, width: 600, height: 20 },
    { ...Defaultplat, x: 940, y: 510, width: 500, height: 290 },
    { ...Defaultplat, x: 500, y: 600, width: 60, height: 60 },
    { ...Defaultplat, ...jumpyplat, x: 750, y: 760, width: 190, height: 20 },
    { ...Defaultplat, ...jumpyplat, x: 500, y: 350, width: 190, height: 20 },
    { ...Defaultplat, ...glidyplat, x: 10, y: 400, width: 190, height: 20 },
    { ...Defaultplat, ...glidyplat, x: 200, y: 500, width: 190, height: 20 },
    { ...Defaultplat, ...lowgravplay, x: 600, y: -100, width: 190, height: 20 },
];

function death() {
    if (player.y > camera.y + canvas.height + 200) {
        player.x = canvas.width / 2 + 400;
        player.y = 300;
        VelX = -50;
    }
}

function drawScore() {
    score = Math.max(0, Math.floor((-player.y + 730) / 100));
    ctx.fillStyle = "gold";
    ctx.font = "70px sans";
    ctx.textAlign = "center";
    ctx.fillText(highscore + "m", canvas.width / 2, 60);
    ctx.font = "40px sans";
    ctx.fillStyle = "black";
    ctx.fillText(score + "m", canvas.width / 2, 110);
}

function UpdateCam() {
    let TarY = player.y - canvas.height / 2 + player.height / 2;
    camera.y += (TarY - camera.y) * camera.speed;
    if (camera.y + canvas.height > canvas.height) camera.y = 0;
}

function gameloop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (score > highscore) highscore = score;

    if (keys["w"] && onground) { VelY -= Jumpstrength; onground = false; }
    if (keys["a"]) VelX -= Playerspeed;
    if (keys["d"]) VelX += Playerspeed;
    if (keys["g"]) cheat = !cheat;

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
            friction = plat.friction;
            gravity = plat.gravity;
            if (plat.onTouch) plat.onTouch();
        } else if (plat.bounced) plat.bounced = false;

        if (sidecolliding) {
            if (VelX > 0 && player.x + player.width > plat.x && player.x < plat.x) {
                player.x = plat.x - player.width;
                VelX = 0;
            } else if (VelX < 0 && player.x < plat.x + plat.width && player.x + player.width > plat.x + plat.width) {
                player.x = plat.x + plat.width;
                VelX = 0;
            }
        }
    }

    if (onground) {
        VelX *= friction;
        if (Math.abs(VelX) < 0.05) VelX = 0;
    } else {
        if (VelX > MAxAirSpeed) VelX = MAxAirSpeed;
        if (VelX < -MAxAirSpeed) VelX = -MAxAirSpeed;
    }

    if (cheat) player.y = -800;

    death();
    UpdateCam();

    ctx.fillStyle = "red";
    ctx.fillRect(player.x, player.y - camera.y, player.height, player.width);

    for (let plat of platforms) {
        ctx.fillStyle = plat.color;
        ctx.fillRect(plat.x, plat.y - camera.y, plat.width, plat.height);
    }

    drawScore();
}

setInterval(gameloop, 1000 / 60);
gameloop();
