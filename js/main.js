const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const PIXELS = 32;
const optionsMenu = ["Attack", "Defense", "Heal"];
const textSize = [40, 32, 32];
const TEXT_TIME = 1000;
const LETTER_TIME = 30;
const HERO_ATTACKS = [["Sword Slash", 25, 0.8], ["Headbutt", 18, 1], ["Revolver Shot", 45, 0.5]];
const ATTACK_DISTANCE = 80;
const ATTACK_TIME = 500;
const HURT_TIME = 300;
const HURT_FORCE = 10;
const DEATH_TIME = 800;
const HORIZON = 176;
const FONT_TITLE = "VT323, monospace";
const COLORS = ["red", "blue", "green", "purple", "yellow"];

const heroIdleImage = new Image();
const slimeIdleImage = new Image();
const ghoulIdleImage = new Image();
const golemIdleImage = new Image();

const heroAttackImage = new Image();
const slimeAttackImage = new Image();
const ghoulAttackImage = new Image();
const golemAttackImage = new Image();

const heroDeathImage = new Image();
const slimeDeathImage = new Image();
const ghoulDeathImage = new Image();

const selectSound = new Audio("assets/sound/select.wav");
const hitSound = new Audio("assets/sound/hit.wav");
const healSound = new Audio("assets/sound/heal.wav");
const missSound = new Audio("assets/sound/miss.wav");
const deathSound = new Audio("assets/sound/death.wav");
const battleSound = new Audio("assets/sound/battle.ogg");
const typeSound = new Audio("assets/sound/type.wav");

selectSound.volume = 0.4;
hitSound.volume = 0.4;
healSound.volume = 0.8;
deathSound.volume = 0.25;
missSound.volume = 0.25;
battleSound.volume = 0.15;
typeSound.volume = 0.2;

battleSound.loop = true;

heroIdleImage.src = "assets/img/hero-idle.png";
slimeIdleImage.src = "assets/img/slime-idle.png";
ghoulIdleImage.src = "assets/img/ghoul-idle.png";
golemIdleImage.src = "assets/img/golem-idle.png";

heroAttackImage.src = "assets/img/hero-dash.png";
slimeAttackImage.src = "assets/img/slime-attack.png";
ghoulAttackImage.src = "assets/img/ghoul-attack.png";
golemAttackImage.src = "assets/img/golem-attack.png";

heroDeathImage.src = "assets/img/hero-death.png";
slimeDeathImage.src = "assets/img/slime-death.png";
ghoulDeathImage.src = "assets/img/ghoul-death.png";

const heroInfo = {flip: false, image: heroIdleImage, frames: 8, width: 48, height: 64, x: 44, y: 208, screenWidth: 384, screenHeight: 512, attackImage: heroAttackImage, attackFrames: 8, deathImage: heroDeathImage, deathFrames: 8};
const slimeInfo = {flip: true, image: slimeIdleImage, frames: 8, width: 80, height: 80, x: 504, y: -64, screenWidth: 560, screenHeight: 560, attackImage: slimeAttackImage, attackFrames: 12, deathImage: slimeDeathImage, deathFrames: 10};
const ghoulInfo = {flip: true, image: ghoulIdleImage, frames: 10, width: 80, height: 80, x: 547, y: -24, screenWidth: 480, screenHeight: 480, attackImage: ghoulAttackImage, attackFrames: 10, deathImage: ghoulDeathImage, deathFrames: 7};
const golemInfo = {flip: true, image: golemIdleImage, frames: 10, width: 80, height: 80, x: 592, y: 8, screenWidth: 400, screenHeight: 400, attackImage: golemAttackImage, attackFrames: 12};

let options = optionsMenu;
let actions;
let control = "round";
let selected = 0;
let messages = [];
let begin;
let lastTic = 0;
let boxY = 816;
let messageY = 816;
let message = "";

let monsters;
let monster;
let hero;
let potionImages;
let heroName = "";

document.addEventListener("keydown", (event) => {
    if(control === "name"){
        if(event.key.length === 1 && heroName.length < 10){
            heroName += event.key;
            playSound(typeSound);
        }
        if(event.key === "Backspace" && heroName.length > 0){
            heroName = heroName.slice(0, -1);
            playSound(typeSound);
        }
    }

    if(event.key.toLocaleLowerCase() === "m" && control !== "name"){
        battleSound.muted = !battleSound.muted;
    }
    if(event.key === "Escape" && control === "attacks"){
        control = "actions";
        selected = 0;
        options = optionsMenu;
    }
    if(event.key === "ArrowUp" && isMenuOpen()){
        playSound(selectSound);
        event.preventDefault();
        selected = (selected - 1 + options.length) % options.length;
    }
    if(event.key === "ArrowDown" && isMenuOpen()){
        playSound(selectSound);
        event.preventDefault();
        selected = (selected + 1) % options.length;
    }
    if(event.key === "Enter"){
        event.preventDefault();

        if(control === "end" || control === "name"){
            battleSound.play();
            startGame();
        }
        else if(control === "title"){
            control = "name";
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

function startGame(){
    monsters = createMonsters();
    monster = monsters[0];
    hero = createHero(heroName.trim() || "Hero", 100, HERO_ATTACKS, heroInfo);

    const chosenColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    potionImages = createPotions(chosenColor);
    
    options = optionsMenu;
    control = "round";
    selected = 0;
    messages = [];
    begin = Date.now();
    addMessage(`A ${monster.name} appeared!`);
}

function playSound(sound){
    sound.currentTime = 0;
    sound.play();
}

function createPotions(color){
    const potions = [];
    const potionEmpty = new Image();
    potionEmpty.src = "assets/img/potion-empty.png";
    potions.push(potionEmpty);
    
    for(let i = 0; i < 3; i++){
        const potionImageFrame = new Image();
        potionImageFrame.src = `assets/img/potion-${color}-${i+1}.png`;
        potions.push(potionImageFrame);
    }

    return potions;
}

function createHero(name, totalLife, attacks, sprite){
    const hero = new Hero(name, totalLife, sprite);
    
    for(const [attackName, damage, chanceAttack] of attacks){
        hero.addAttack(attackName, damage, chanceAttack);
    }

    return hero;
}

function createMonster(name, totalLife, chanceToDefend, attacks, sprite){
    const monster = new Monster(name, totalLife, chanceToDefend, sprite);

    for(const [attackName, damage] of attacks){
        monster.addAttack(attackName, damage);
    }

    return monster;
}

function createMonsters(){
    return [
        createMonster("Slime", 40, 0.1, [["Goo", 6], ["Leap", 10], ["Acid", 14]], slimeInfo),
        createMonster("Ghoul", 60, 0.2, [["Scratch", 10], ["Bite", 15], ["Flying Bone", 20]], ghoulInfo),
        createMonster("Golem", 100, 0.3, [["Rock Throw", 15], ["Punch", 22], ["Earthquake", 32]], golemInfo)
    ]
}

function isMenuOpen(){
    return (control === "actions" || control === "attacks");
}

function nextMessage(){
    messages.shift();

    if(!messages.length){
        if(!hero.isAlive()){
            control = "end";
        }
        else if(!monster.isAlive() && monsters.length > 1){
            monsters.shift();
            monster = monsters[0];
            addMessage(`A ${monster.name} appeared!`);
        }
        else if(!monster.isAlive()){
            control = "end";
        }
        else{
            control = "actions";
        }
    }

    if(control !== "actions"){
        begin = Date.now();
    }
}

function addMessage(text, attacker = null, target = null, defeated = null){
    messages.push({text: text, heroLife: hero.currLife, monsterLife: monster.currLife, attacker: attacker, target: target, defeated: defeated});
}

function checkStatus(choice){
    aRound(hero, monster, choice);
    begin = Date.now();
    control = "round";
}

function drawName(){
    const cursor = Math.floor(Date.now() / 500) % 2 === 0 ? "_" : " ";

    const frameHero = Math.floor(Date.now() / 120) % heroInfo.frames;
    drawSprite(heroInfo, 0, heroIdleImage, frameHero);

    const monsters = [slimeInfo, ghoulInfo, golemInfo];
    const idx = Math.floor(Date.now() / 1000) % monsters.length;
    const monster = monsters[idx];
    const frameMonster = Math.floor(Date.now() / 120) % monster.frames;
    drawSprite(monster, 0, monster.image, frameMonster);

    const x = canvas.width / 2 - 340 / 2;
    ctx.fillStyle = "#f8f0dc";
    ctx.fillRect(x, 344, 340, 80);
    ctx.strokeStyle = "#2f3e5c";
    ctx.lineWidth = 10;
    ctx.strokeRect(x, 344, 340, 80);


    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#1f1f2e";
    ctx.font = `64px ${FONT_TITLE}`;
    ctx.fillText("What's your name?", canvas.width / 2, 130);
    ctx.fillText(`${heroName}${cursor}`, canvas.width / 2, 400);
    ctx.font = `40px ${FONT_TITLE}`;
    if(Math.floor(Date.now() / 500) % 2 === 0){
        ctx.fillText("Press Enter to confirm", canvas.width / 2, 700);
    }
    ctx.restore();
}

function drawFloor(){
    ctx.fillStyle = "#bfe6f5";
    ctx.fillRect(0, 0, canvas.width, HORIZON);

    for(let i = 0; i < 13; i++){
        ctx.fillStyle = i % 2 === 0 ? "#8fc77a" : "#86bf71";
        ctx.fillRect(0, i * 48 + HORIZON, canvas.width, 48);
    }
}

function drawPlatform(x, y, radiusX, radiusY){
    ctx.fillStyle = "#6fa85c";
    drawPixelEllipse(x, y, radiusX, radiusY);

    ctx.fillStyle = "#a9d98f";
    drawPixelEllipse(x, y,  radiusX - 8, radiusY - 8);
}

function drawPixelEllipse(x, y, radiusX, radiusY){
    for(let dy = -radiusY; dy < radiusY; dy += 8){
        let mid = radiusX * Math.sqrt(1 - ((dy + 4) / radiusY)**2);
        mid = Math.round(mid / 8) * 8;
        ctx.fillRect(x - mid, dy + y, mid * 2, 8);
    }
}

function drawScenery(){
    drawFloor();
    drawPlatform(240, 552, 190, 40);
    drawPlatform(784, 264, 170, 40);
}

function drawSelectionBox(selected, options){
    ctx.fillStyle = "#f8f0dc";
    ctx.fillRect(PIXELS, boxY, canvas.width - 2 * PIXELS, PIXELS * 6);
    ctx.strokeStyle = "#2f3e5c";
    ctx.lineWidth = 10;
    ctx.strokeRect(PIXELS, boxY, canvas.width - 2 * PIXELS, PIXELS * 6);

    const yBox = boxY + 56;
    ctx.fillStyle = "#1f1f2e";

    for(let i = 0; i < options.length; i++){
        const yTextBox = yBox + (i * 48);

        ctx.font = `${textSize[i]}px ${FONT_TITLE}`;
        if(selected === i){
            ctx.fillText(">", PIXELS * 2, yTextBox);
        }
        if(options[i] === "Heal"){
            const frame = hero.potions === 0 ? 0 : Math.floor(Date.now() / 120) % 8;
            const col = frame % 3;
            const row = Math.floor(frame / 3);

            ctx.fillText(`x${hero.potions}`, 264, yTextBox);
            ctx.drawImage(
                potionImages[hero.potions],
                col * 16, row * 16, 16, 16,
                224, yTextBox - 24, 32, 32
            );
        }
        if(control === "attacks"){
            const infoAttack = hero.attacks.get(options[i]);
            const hitChance = Math.round(infoAttack.chanceAttack * 100);
            ctx.fillText(infoAttack.damage, 480, yTextBox);
            ctx.fillText(`${hitChance}%`, 580, yTextBox);
        }

        ctx.fillText(options[i], PIXELS * 3, yTextBox);
    }
}

function drawCreature(x, y, creature){
    const displacement = attackOffSet(creature);
    const tremor = hurtOffSet(creature);
    const result = displacement + tremor;
    const progress = attackProgress(creature);
    const death = deathProgress(creature);

    let image = creature.sprite.image;
    let frame = Math.floor(Date.now() / 120) % creature.sprite.frames;

    if(progress < 1 && creature.sprite.attackImage){
        image = creature.sprite.attackImage;
        frame = Math.floor(progress * creature.sprite.attackFrames);
    }

    if(creature.sprite.deathImage && creature.deathBegin){
        image = creature.sprite.deathImage;
        frame = Math.min(Math.floor(death * creature.sprite.deathFrames), creature.sprite.deathFrames - 1);
    }

    ctx.globalAlpha = creature.sprite.deathImage ? 1 : 1 - death;
    drawSprite(creature.sprite, result, image, frame);
    ctx.globalAlpha = 1 - death;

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
    ctx.font = `32px ${FONT_TITLE}`;
    ctx.fillText(creature.name, x, y-40);
    ctx.globalAlpha = 1;
}

function drawSprite(sprite, displacement, image, frame){
    const frameX = frame * sprite.width;
    let xSprite = sprite.x;

    ctx.save();
    ctx.translate(displacement, 0)
    if(sprite.flip){
        ctx.translate(sprite.x + sprite.screenWidth, 0);
        ctx.scale(-1, 1);
        xSprite = 0;
    }

    ctx.drawImage(
        image,
        frameX, 0, sprite.width, sprite.height,
        xSprite, sprite.y, sprite.screenWidth, sprite.screenHeight
    );

    ctx.restore();
}

function drawTitle(){
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = `120px ${FONT_TITLE}`;
    ctx.fillStyle = "#1f1f2e";
    ctx.fillText("Monster Arena", canvas.width / 2, 130);
    ctx.font = `40px ${FONT_TITLE}`;
    if(Math.floor(Date.now() / 500) % 2 === 0){
        ctx.fillText("Press Enter to start", canvas.width / 2, 700);
    }

    const frameHero = Math.floor(Date.now() / 120) % heroInfo.frames;
    const frameGolem = Math.floor(Date.now() / 120) % golemInfo.frames;
    drawSprite(heroInfo, 0, heroIdleImage, frameHero);
    drawSprite(golemInfo, 0, golemIdleImage, frameGolem);

    ctx.restore();
}

function attackOffSet(creature){
    const direction = creature.sprite.flip === true ? -1 : 1;
    const progress = attackProgress(creature);
    let displacement = progress < 1 ? Math.sin(progress * Math.PI) * ATTACK_DISTANCE : 0;
    displacement *= direction;

    return displacement;
}

function hurtOffSet(creature){
    const progress = (Date.now() - creature.hurtBegin) / HURT_TIME;
    const tremor = progress < 1 && progress > 0 ? Math.sin(progress * Math.PI * 6) * HURT_FORCE : 0;

    return tremor;
}

function attackProgress(creature){
    const progress = (Date.now() - creature.attackBegin) / ATTACK_TIME;
    return progress;
}

function deathProgress(creature){
    const progress = creature.deathBegin === null ? 0 : Math.min((Date.now() - creature.deathBegin) / DEATH_TIME, 1);
    return progress;
}

function drawMessageBox(){
    const boxHeight = 96;
    const yText = messageY + 56;

    ctx.fillStyle = "#f8f0dc";
    ctx.font = `32px ${FONT_TITLE}`;
    ctx.fillRect(PIXELS, messageY, canvas.width - 2 * PIXELS, boxHeight);
    ctx.strokeStyle = "#2f3e5c";
    ctx.lineWidth = 10;
    ctx.strokeRect(PIXELS, messageY, canvas.width - 2 * PIXELS, boxHeight);

    ctx.fillStyle = "#1f1f2e";

    let letters = Math.floor((Date.now() - begin) / LETTER_TIME);
    let messageSliced = message.slice(0, letters);

    ctx.fillText(messageSliced, PIXELS * 3, yText);
}

function draw(selected, options){
    drawScenery();

    if(control === "title"){
        drawTitle();
    }
    else if(control === "name"){
        drawName();
    }
    else{
        drawCreature(160, 352, hero);
        drawCreature(704, 128, monster);
        drawSelectionBox(selected, options);
        drawMessageBox();
    }

    if(control !== "name"){
        const instruction = battleSound.muted ? "Music on" : "Music off"; 
        ctx.fillStyle = "#1f1f2e";
        ctx.font = `24px ${FONT_TITLE}`;
        ctx.fillText(`M: ${instruction}`, 24, 40);
    }
}

function approach(actual, target){
    return actual + (target - actual) * 0.2;
}

function typingTime(){
    return message.length * LETTER_TIME;
}

function isTyping(){
    return Date.now() - begin < typingTime();
}

function update(){
    for(let i = 0; i < options.length; i++){
        const target = i == selected ? 40 : 32;

        textSize[i] = approach(textSize[i], target);
    }

    const targetLifeHero = control === "round" ? messages[0].heroLife : hero.currLife;
    const targetLifeMonster = control === "round" ? messages[0].monsterLife : monster.currLife;

    if(!isTyping()){
        hero.shownLife = approach(hero.shownLife, targetLifeHero);
        monster.shownLife = approach(monster.shownLife, targetLifeMonster);
    }

    if(control === "round" && isTyping() && Date.now() - lastTic > 80){
        playSound(typeSound);
        lastTic = Date.now();
    }

    if(control === "round" && !isTyping() && messages[0].attacker != null){
        messages[0].attacker.attackBegin = Date.now();
        if(messages[0].target === null){
            playSound(missSound);
        }

        messages[0].attacker = null;
    }

    if(control === "round" && !isTyping() && messages[0].target != null){
        messages[0].target.hurtBegin = Date.now() + ATTACK_TIME / 2;
        setTimeout(() => {
            playSound(hitSound);
        }, ATTACK_TIME / 2);

        messages[0].target = null;
    }

    if(control === "round" && messages[0].defeated != null){
        messages[0].defeated.deathBegin = Date.now();
        playSound(deathSound);
        messages[0].defeated = null;
    }

    if(control === "round" && Date.now() - begin > TEXT_TIME + typingTime()){
        nextMessage();
    }

    const targetY = isMenuOpen() ? 576 : 816;
    boxY = approach(boxY, targetY);

    const targetMessageY = isMenuOpen() ? 816 : 672;
    messageY = approach(messageY, targetMessageY);

    if(control === "round"){
        message = messages[0].text;
    }
    else if(control === "end"){
        message = "Game over! Press Enter to play again!";
    }
}

function loop(){
    update();
    draw(selected, options);
    requestAnimationFrame(loop);
}

function describeAction(name, action){
    if(action.type === "attack"){
        if(action.damage === 0){
            return `Bad luck! ${action.attackName} missed!`;
        }

        return `${name} used ${action.attackName} and dealt ${action.damage} damage!`;
    }
    else if(action.type === "defense"){
        return `${name} braces for the next hit!`;
    }
    else if(action.type === "heal"){
        return `${name} recovered ${action.healingPoints} HP!`;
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
        if(cured === undefined){
            if(hero.potions === 0){
                addMessage("You're out of potions! Good luck...");
            }
            else{
                addMessage(`${hero.name} is already at full health!`);
            }

            return {status: "invalid"};
        }
        
        playSound(healSound);
        decisionHero = {type: "heal", healingPoints: cured};
    }

    if(choice.type === "attack"){
        const target = decisionHero.damage === 0 ? null : monster;
        addMessage(describeAction(hero.name, decisionHero), hero, target); 
    }
    else{
        addMessage(describeAction(hero.name, decisionHero));
    }

    if(!monster.isAlive()){
        addMessage(`Victory! ${hero.name} defeated the ${monster.name}!`, null, null, monster);
        return {status: "victory", heroAction: decisionHero};
    }

    const decisionMonster = monster.decision(hero);

    if(decisionMonster.type === "attack"){
        const target = decisionMonster.damage === 0 ? null : hero;
        addMessage(describeAction(monster.name, decisionMonster), monster, target); 
    }
    else{
        addMessage(describeAction(monster.name, decisionMonster));
    }

    if(!hero.isAlive()){
        addMessage(`Not this time... ${hero.name} was defeated by the ${monster.name}!`, null, null, hero);
        return {status: "defeat", heroAction: decisionHero, monsterAction: decisionMonster};
    }

    return {status: "continues", heroAction: decisionHero, monsterAction: decisionMonster};
}

function main(){
    startGame();
    control = "title";
    loop();
}

main();