import { Particle } from '../FX/Particle';

export class Synapse {
    constructor(startNeuron, endNeuron) {
        this.start = startNeuron;
        this.end = endNeuron;
        this.strength = 0.3; // 0 to 1
        this.pulseProgress = 0; // 0 to 1, position of the light pulse
        this.isPulsing = false;
    }

    triggerPulse(sourceNode) {
        this.isPulsing = true;
        this.pulseProgress = 0;
        // Determine direction: 1 = start->end, -1 = end->start
        this.direction = (sourceNode === this.end) ? -1 : 1;
    }

    update() {
        let newParticles = [];
        if (this.isPulsing) {
            this.pulseProgress += 0.03; // Faster pulse
            if (this.pulseProgress >= 1) {
                this.isPulsing = false;
                this.pulseProgress = 0;
                newParticles = this.createImpactParticles();
            }
        }
        return newParticles;
    }

    createImpactParticles() {
        const particles = [];
        const target = this.direction === 1 ? this.end : this.start;

        for (let i = 0; i < 8; i++) {
            particles.push(new Particle(target.x, target.y, '#f59e0b', { // Amber Spark (Impact)
                speed: Math.random() * 2 + 1,
                decay: 0.03,
                size: Math.random() * 2 + 1,
                type: 'glow'
            }));
        }
        return particles;
    }

    getCurvePoints() {
        const dx = this.end.x - this.start.x;
        const dy = this.end.y - this.start.y;

        const midX = (this.start.x + this.end.x) / 2;
        const midY = (this.start.y + this.end.y) / 2;

        // Reduced offset for straighter, tauter lines (Obsidian style)
        const offsetScale = 0.1;
        const seed = (this.start.x * this.end.y) % 1000;
        const side = seed > 500 ? 1 : -1;

        const cp1x = midX - (dy * offsetScale * side);
        const cp1y = midY + (dx * offsetScale * side);

        return { cp1x, cp1y };
    }

    draw(ctx) {
        // Draw Connection Line
        const { cp1x, cp1y } = this.getCurvePoints();

        ctx.beginPath();
        ctx.moveTo(this.start.x, this.start.y);
        ctx.quadraticCurveTo(cp1x, cp1y, this.end.x, this.end.y);

        const isCollapsed = this.strength <= 0;

        // Theme: Deep Blue / Cyan Lines
        let r = 56, g = 189, b = 248; // Sky-400 (Faint Blue)
        let alpha = 0.15; // Very faint base

        if (isCollapsed) {
            r = 100; g = 20; b = 20; alpha = 0.05;
        } else if (this.strength > 0.8) {
            // Strong connection: Electric Cyan
            r = 0; g = 240; b = 255; alpha = 0.4;
        } else {
            alpha = 0.1 + (this.strength * 0.2);
        }

        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        // Thinner lines
        ctx.lineWidth = isCollapsed ? 0.5 : (0.5 + this.strength * 0.5); // Max 1.0px

        ctx.stroke();

        // Draw Pulse (Electric Signal)
        if (this.isPulsing) {
            // t goes 0->1. If direction is -1, we invert t for visual position
            let t = this.pulseProgress;
            if (this.direction === -1) t = 1 - t;

            const invT = 1 - t;

            const p0x = this.start.x; const p0y = this.start.y;
            const p1x = cp1x; const p1y = cp1y;
            const p2x = this.end.x; const p2y = this.end.y;

            const currentX = (invT * invT * p0x) + (2 * invT * t * p1x) + (t * t * p2x);
            const currentY = (invT * invT * p0y) + (2 * invT * t * p1y) + (t * t * p2y);

            // Electric Arc Effect
            const tailLength = 0.35; // Longer tail
            const segments = 12; // More segments for smoother jaggedness

            ctx.beginPath();
            ctx.strokeStyle = '#00f0ff'; // Electric Cyan Pulse
            ctx.lineWidth = 2.5; // Slightly thicker core
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            // Draw a zig-zag tail behind the head
            let prevX = currentX;
            let prevY = currentY;

            ctx.moveTo(currentX, currentY);

            for (let i = 1; i <= segments; i++) {
                // Calculate position slightly behind
                const backT = t - ((i / segments) * tailLength * (this.direction === 1 ? 1 : -1));
                if ((this.direction === 1 && backT < 0) || (this.direction === -1 && backT > 1)) break;

                const bInvT = 1 - backT;
                const bx = (bInvT * bInvT * p0x) + (2 * bInvT * backT * p1x) + (backT * backT * p2x);
                const by = (bInvT * bInvT * p0y) + (2 * bInvT * backT * p1y) + (backT * backT * p2y);

                // Add Jitter (Zig Zag) - More chaotic
                const jitterScale = 15 * (1 - (i / segments)); // Taper
                const jitter = (Math.random() - 0.5) * jitterScale;

                const perpX = -(by - prevY);
                const perpY = (bx - prevX);
                const len = Math.sqrt(perpX * perpX + perpY * perpY);

                if (len > 0) {
                    const nx = perpX / len;
                    const ny = perpY / len;
                    ctx.lineTo(bx + nx * jitter, by + ny * jitter);
                    prevX = bx;
                    prevY = by;
                }
            }

            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 10;
            ctx.stroke();
            ctx.shadowBlur = 0; // Reset
        }
    }
}
