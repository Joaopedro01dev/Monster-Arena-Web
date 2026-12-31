const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const PIXELS = 32;
const optionsMenu = ["Attack", "Defense", "Heal"];
const textSize = [32, 24, 24];
const hero = new Hero("Joao", 100);
const monster = new Monster("Golem", 60, 0.3);

let options = optionsMenu;
let actions;
let control = "actions";
let selected = 0;

hero.addAttack("Golpe de espada", 20);
hero.addAttack("Cabeçada", 20);
hero.addAttack("Tiro de 38", 20);
monster.addAttack("Murro", 40);

document.addEventListener("keydown", (event) => {
    if(event.key === "ArrowUp"){
        event.preventDefault();
        selected = (selected - 1 + options.length) % options.length;
    }
    if(event.key === "ArrowDown"){
        event.preventDefault();
        selected = (selected + 1) % options.length;
    }
    if(event.key === "Enter"){
        event.preventDefault();

        if(control === "end"){

        }
        else if(control === "actions"){
            actions = options[selected];

            if(actions === "Attack"){
                control = "attacks";
                selected = 0;

                options = Array.from(hero.attacks.keys());
            }
            else if(actions === "Defense"){
                checkStatus({type: "defense"});
            }
            else if(actions === "Heal"){
                checkStatus({type: "heal"});
            }
        }
        else if(control === "attacks"){
            control = "actions";

            checkStatus({type: "attack", attackName: options[selected]});
            selected = 0;
            options = optionsMenu;
        }
    }
});

function checkStatus(choice){
    let result = aRound(hero, monster, choice);
    if(result.status === "victory" || result.status === "defeat") control = "end";
}

function drawFloor(){
    ctx.fillStyle = "#8fc77a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSelectionBox(selected, options){
    ctx.fillStyle = "salmon";
    ctx.fillRect(PIXELS, canvas.height - 7 * PIXELS, canvas.width - 2 * PIXELS, PIXELS * 6);
    ctx.strokeStyle = "brown";
    ctx.lineWidth = 10;
    ctx.strokeRect(PIXELS, canvas.height - 7 * PIXELS, canvas.width - 2 * PIXELS, PIXELS * 6);

    const yBox = 632;
    ctx.fillStyle = "#1f1f2e";
    ctx.font = "24px monospace";
    for(let i = 0; i < options.length; i++){
        const yTextBox = yBox + (i * 48);

        ctx.font = `${textSize[i]}px monospace`;
        if(selected === i){
            ctx.fillText(">", PIXELS * 2, yTextBox);
        }
        ctx.fillText(options[i], PIXELS * 3, yTextBox);
    }
}

function drawCreature(x ,y, creature, color){
    let bodySize = 5 * PIXELS;

    ctx.fillStyle = color;
    ctx.fillRect(x, y, bodySize, bodySize);

    ctx.lineWidth = 4;
    ctx.fillStyle = "#3a3a4a";
    ctx.fillRect(x, y-32, PIXELS * 5, PIXELS / 2);

    const lifeRatio = creature.shownLife / creature.totalLife;
    if(lifeRatio > 0.5){
        ctx.fillStyle = "#4cd05a";
    }
    else if(lifeRatio > 0.2){
        ctx.fillStyle = "#f2c230";      
    }
    else{
        ctx.fillStyle = "#e04848";
    }

    ctx.fillRect(x, y-32, lifeRatio * PIXELS * 5, PIXELS / 2);

    ctx.strokeStyle = "#1f1f2e";
    ctx.strokeRect(x, y-32, PIXELS * 5, PIXELS / 2);

    ctx.fillStyle = "#1f1f2e";
    ctx.font = "24px monospace";
    ctx.fillText(creature.name, x, y-40);
}

function draw(selected, options){
    drawFloor();
    drawCreature(160, 352, hero, "#3b6fb6");
    drawCreature(704, 128, monster, "#8a6f5a");
    drawSelectionBox(selected, options);
}

function approach(actual, target){
    return actual + (target - actual) * 0.2;
}

function update(){
    for(let i = 0; i < options.length; i++){
        const target = i == selected ? 32 : 24;

        textSize[i] = approach(textSize[i], target);
    }

    hero.shownLife = approach(hero.shownLife, hero.currLife);
    monster.shownLife = approach(monster.shownLife, monster.currLife);
}

function loop(){
    update();
    draw(selected, options);
    requestAnimationFrame(loop);
}

function describeAction(name, action){
    if(action.type === "attack"){
        return `${name} usou ${action.attackName} e causou ${action.damage} de dano!`;
    }
    else if(action.type === "defense"){
        return `${name} se defendeu!`;
    }
    else if(action.type === "heal"){
        return `${name} recuperou ${action.healingPoints} de vida!`;
    }
}

function aRound(hero, monster, choice){
    let decisionHero = {};

    if(choice.type === "attack"){
        let attackDamage = hero.attack(choice.attackName, monster);
        if(attackDamage === undefined) return {status: "invalid"};

        decisionHero = {type: "attack", attackName: choice.attackName, damage: attackDamage};
    }
    else if(choice.type === "defense"){
        hero.defend();
        decisionHero = {type: "defense"};
    }
    else if(choice.type === "heal"){
        let cured = hero.heal();
        if(cured === undefined) return {status: "invalid"};
        
        decisionHero = {type: "heal", healingPoints: cured};
    }

    if(!monster.isAlive()){
        return {status: "victory", heroAction: decisionHero};
    }

    const decisionMonster = monster.decision(hero);

    if(!hero.isAlive()){
        return {status: "defeat", heroAction: decisionHero, monsterAction: decisionMonster};
    }

    return {status: "continues", heroAction: decisionHero, monsterAction: decisionMonster};
}

function main(){
    loop();
}

main();