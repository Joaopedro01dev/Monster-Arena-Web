class Creature {
    constructor(name, totalLife, sprite){
        this.name = name;
        this.totalLife = totalLife;
        this.currLife = totalLife;
        this.shownLife = totalLife;
        this.attacks = new Map();
        this.defense = false;
        this.sprite = sprite;
        this.attackBegin = 0;
        this.hurtBegin = 0;
        this.deathBegin = null;       
    }

    getName(){ return this.name; }
    isAlive(){ return this.currLife > 0; }
    isDefending(){ return this.defense; }
    defend(){ this.defense = true; }

    addAttack(name, damage, chanceAttack = 1){
        this.attacks.set(name, {damage: damage, chanceAttack: chanceAttack});
    }

    attack(attackName, target){
        if(!this.isAlive() || !this.attacks.has(attackName)) return;

        this.defense = false;
        let infoAttack = this.attacks.get(attackName);

        const chance = Math.random();
        if(chance >= infoAttack.chanceAttack){
            return 0;
        }

        let newDamage = target.takeDamage(infoAttack.damage);

        return newDamage;
    }

    takeDamage(damage){
        let newDamage = this.isDefending() ? Math.floor(damage/2) : damage;
        let life = this.currLife - newDamage;
        this.currLife = Math.max(0, life);

        return newDamage;
    }
}

class Monster extends Creature {
    constructor(name, totalLife, chanceToDefend, sprite){
        super(name, totalLife, sprite);
        this.chanceToDefend = chanceToDefend;
    }

    decision(target){
        const chance = Math.random();
        if(chance < this.chanceToDefend){
            this.defend();

            return {type: "defense"};
        }
        else{
            const keys = Array.from(this.attacks.keys());
            const chosenAttack = keys[Math.floor(Math.random() * keys.length)];
            const finalDamage = this.attack(chosenAttack, target);

            return {type: "attack", attackName: chosenAttack, damage: finalDamage};
        }
    }
}