const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

function drawingFloor(){
    ctx.fillStyle = "lightgreen";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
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
    drawingFloor();
}

main();