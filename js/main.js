const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

function writeFloor(){
    ctx.fillStyle = "lightgreen";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function main(){
    writeFloor();
}

main();