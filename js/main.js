const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const PIXELS = 32;


const optionsMenu = ["Attack", "Defense", "Heal"];
let options = optionsMenu;
let actions;
let control = "actions";
let selected = 0;

const hero = new Hero("Joao", 100);
const monster = new Monster("Golem", 60, 0.5);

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

    draw(selected, options);
});

function checkStatus(choice){
    let result = aRound(hero, monster, choice);

    if(result.status === "victory" || result.status === "defeat") control = "end";
}

function drawFloor(){
    ctx.fillStyle = "lightgreen";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSelectionBox(selected, options){
    ctx.fillStyle = "salmon";
    ctx.fillRect(PIXELS, canvas.height - 7 * PIXELS, canvas.width - 2 * PIXELS, PIXELS * 6);
    ctx.strokeStyle = "brown";
    ctx.lineWidth = 10;
    ctx.strokeRect(PIXELS, canvas.height - 7 * PIXELS, canvas.width - 2 * PIXELS, PIXELS * 6);

    const yBox = 632;

    ctx.fillStyle = "black";
    ctx.font = "24px monospace";
    for(let i = 0; i < options.length; i++){
        const yTextBox = yBox + (i * 48);

        if(selected === i){
            ctx.fillText(">", PIXELS * 2, yTextBox);
        }
        ctx.fillText(options[i], PIXELS * 3, yTextBox);
    }
}

function draw(selected, options){
    drawFloor();
    drawSelectionBox(selected, options);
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
    draw(selected, options);
}

main();