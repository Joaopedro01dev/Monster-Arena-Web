class Hero extends Creature {
    constructor(name, totalLife, sprite){
        super(name, totalLife, sprite);
        this.potions = 3;
    }

    heal(){
        if(this.potions === 0) return;
        if(this.currLife === 0 || this.currLife == this.totalLife) return;

        const actualLife = this.currLife;
        this.currLife = Math.min(this.totalLife, this.currLife + 30);
        this.potions--;
        this.defense = false;

        return this.currLife - actualLife;
    }
}