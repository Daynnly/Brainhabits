export class Particle {
    constructor(x, y, color, options = {}) {
        this.x = x;
        this.y = y;
        this.color = color;

        const speed = options.speed || (Math.random() * 2 + 1);
        const angle = options.angle !== undefined ? options.angle : (Math.random() * Math.PI * 2);

        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        this.life = 1.0;
        this.decay = options.decay || (Math.random() * 0.02 + 0.01);
        this.size = options.size || (Math.random() * 3 + 1);

        this.gravity = options.gravity || 0;
        this.friction = options.friction || 0.95;
        this.type = options.type || 'circle'; // 'circle', 'glow', 'square'
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        this.vy += this.gravity;
        this.vx *= this.friction;
        this.vy *= this.friction;

        this.life -= this.decay;
    }

    draw(ctx) {
        if (this.life <= 0) return;

        ctx.save();
        ctx.globalAlpha = Math.max(0, this.life);
        ctx.fillStyle = this.color;

        if (this.type === 'glow') {
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
        }

        ctx.beginPath();
        if (this.type === 'square') {
            ctx.rect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
        } else if (this.type === 'shockwave') {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size * (2 - this.life), 0, Math.PI * 2);
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 2;
            ctx.stroke();
            return; // Exit early for stroke-only
        } else {
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
    }
}
