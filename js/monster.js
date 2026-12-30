class Creature {
    constructor(name, totalLife){
        this.name = name;
        this.life = totalLife;
        this.currLife = totalLife;
        this.attacks = new Map();
        this.defense = false;
    }

    getName(){ return this.name; }
    isAlive(){ return this.currLife > 0; }
    isDefending(){ return this.defense; }
    defend(){ this.defense = true; }

    addAttack(name, damage){
        this.attacks.set(name, damage);
    }

    attack(attackName, target){
        if(!this.isAlive() || !this.attacks.has(attackName)) return;

        this.defense = false;
        target.takeDamage(this.attacks.get(attackName));
    }

    takeDamage(damage){
        let newDamage = this.isDefending() ? Math.floor(damage/2) : damage;
        let life = this.currLife - newDamage;
        this.currLife = life <= 0 ? 0 : life;
    }
}