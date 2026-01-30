const hexToRgba = (hex, alpha) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export class Neuron {
    constructor(x, y, label, isActive = false, type = 'habit') {
        this.x = x;
        this.y = y;
        this.label = label;
        this.isActive = isActive;
        this.type = type; // 'habit' | 'super'

        const baseRadius = type === 'super' ? 50 : 25; // Super nodes are larger
        this.baseRadius = baseRadius;
        this.targetRadius = baseRadius;
        this.currentRadius = baseRadius;

        // Physics & Animation
        this.velocity = { x: 0, y: 0 };
        this.phase = Math.random() * Math.PI * 2;

        // Cosmic / Visual Properties
        this.alpha = 1.0; // Dynamic opacity for LOD
        this.glowStrength = 0; // Dynamic glow
        this.nebulaColor = type === 'super' ? '#F59E0B' : null; // For Stage 2/3 Nebula effects (using neuron's color for super)
        this.orbitSpeed = 0.002 + Math.random() * 0.003; // For Stage 4 orbits

        // Colors
        this.color = type === 'super' ? '#F59E0B' : '#4B5945';
        this.isHovered = false;

        this.strength = 0.5; // 0 to 1
        this.streak = 0;

        // Physics
        this.vx = 0;
        this.vy = 0;
        this.baseX = x;
        this.baseY = y;
    }

    update(time, isHovered = false) {
        // Breathing animation: smooth sine wave
        // Base speed = 0.002
        // Speed bonus = streak * 0.0005 (cap at some point)
        // Hover bonus: much faster breathing (Anticipation)
        const speed = isHovered ? 0.015 : (0.002 + Math.min(0.005, this.streak * 0.0005));

        // Amplitude bonus for active streaks
        // Hover bonus: slightly larger pulse
        const amplitude = (isHovered ? 6 : 3) + Math.min(5, this.streak * 0.5);

        this.currentRadius = this.baseRadius + Math.sin(time * speed + this.phase) * amplitude;
    }

    draw(ctx, lodScale = 1, chargeProgress = 0) {
        const isSuper = this.type === 'super';
        ctx.save();
        ctx.translate(this.x, this.y);

        // Breathing animation
        const breathe = Math.sin(Date.now() * (isSuper ? 0.001 : 0.002) + this.phase) * (isSuper ? 0.02 : 0.05) + 1;
        const radius = this.currentRadius * breathe;

        // 1. Ambient Glow (Soft, Deep)
        const glowRadius = radius * (isSuper ? 3.0 : 2.0);
        const glow = ctx.createRadialGradient(0, 0, radius * 0.5, 0, 0, glowRadius);
        glow.addColorStop(0, hexToRgba(this.color, isSuper ? 0.6 : 0.4));
        glow.addColorStop(0.5, hexToRgba(this.color, isSuper ? 0.3 : 0.1));
        glow.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.beginPath();
        ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();

        // 2. Membrane (Body)
        const bodyGrad = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, 0, 0, 0, radius);
        bodyGrad.addColorStop(0, hexToRgba(this.color, 0.8));
        bodyGrad.addColorStop(1, hexToRgba(this.color, 0.4));

        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = hexToRgba(this.color, 0.5);
        ctx.lineWidth = 1;
        ctx.fill();
        ctx.stroke();

        // 3. Nucleus (The "Brain")
        if (!isSuper) {
            ctx.beginPath();
            ctx.arc(0, 0, radius * 0.35, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
        } else {
            ctx.beginPath();
            ctx.arc(0, 0, radius * 0.5, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.2)';
            ctx.fill();
        }

        // CHARGING EFFECT (New)
        if (chargeProgress > 0) {
            ctx.beginPath();
            ctx.arc(0, 0, radius * 1.5, -Math.PI / 2, (-Math.PI / 2) + (Math.PI * 2 * chargeProgress));
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 4;
            ctx.shadowColor = '#ffffff';
            ctx.shadowBlur = 20;
            ctx.lineCap = 'round';
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Shake effect
            const shake = (Math.random() - 0.5) * 5 * chargeProgress;
            ctx.translate(shake, shake);
        }

        // 4. Specular Highlight
        ctx.beginPath();
        ctx.ellipse(-radius * 0.3, -radius * 0.35, radius * 0.3, radius * 0.15, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fill();

        // 5. Active State / Super Ring
        if (this.isHovered || isSuper) {
            const ringRadius = radius * (isSuper ? 1.2 : 1.4);
            ctx.beginPath();
            ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = isSuper ? 1.5 : 0.5;
            if (!isSuper) ctx.setLineDash([2, 4]);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // 6. Typography
        if (lodScale > 0.4 || this.isHovered || isSuper) {
            // ... (keep existing)
            ctx.globalAlpha = isSuper ? 1 : Math.min(1, (lodScale - 0.4) * 2 + (this.isHovered ? 1 : 0));

            const text = this.label;
            const fontSize = isSuper ? Math.max(14, 20 / lodScale) : 13 / lodScale;
            ctx.font = `${isSuper ? '600' : '500'} ${fontSize}px "Outfit", sans-serif`;

            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.shadowColor = 'rgba(0,0,0,0.8)';
            ctx.shadowBlur = 4;

            ctx.fillText(text, 0, radius * 1.5 + (isSuper ? 10 : 0));

            ctx.shadowBlur = 0;

            if (this.streak > 0 && !isSuper) {
                ctx.font = `400 ${10 / lodScale}px "Outfit", sans-serif`;
                ctx.fillStyle = '#f59e0b';
                ctx.fillText(`${this.streak} DAYS`, 0, radius * 1.6 + 14);
            }
        }

        ctx.restore();
    }
}
