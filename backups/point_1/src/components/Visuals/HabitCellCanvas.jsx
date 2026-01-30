import React, { useRef, useEffect } from 'react';

const HabitCellCanvas = ({ habit, simulatedDate, isAnticipating }) => {
    const canvasRef = useRef(null);
    const animationRef = useRef(null);

    const getDecayState = () => {
        if (!habit.history || habit.history.length === 0) return 'seed';

        const historySet = new Set(habit.history.map(h => new Date(h).setHours(0, 0, 0, 0)));
        const today = new Date(simulatedDate).setHours(0, 0, 0, 0);

        let daysSince = 0;
        let d = today;
        while (daysSince < 10) {
            if (historySet.has(d)) break;
            d -= 86400000;
            daysSince++;
        }

        if (daysSince <= 1) return 'reinforced';
        if (daysSince === 2) return 'unstable';
        if (daysSince === 3) return 'fading';
        return 'collapsed';
    };

    // Helper for Hex to RGBA
    const hexToRgba = (hex, alpha) => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    const drawCell = (ctx, cx, cy, radius, opacity, colors, instability = 0) => {
        ctx.save();
        ctx.globalAlpha = opacity;

        // 1. Outer Glow (Cosmic Aura)
        const glowRadius = radius * 2.5;
        const glow = ctx.createRadialGradient(cx, cy, radius * 0.5, cx, cy, glowRadius);
        glow.addColorStop(0, hexToRgba(colors.main, 0.4));
        glow.addColorStop(0.5, hexToRgba(colors.main, 0.1));
        glow.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.globalCompositeOperation = 'screen'; // Additive blending for neon feel
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';

        // 2. Membrane (Body)
        const xShake = (Math.random() - 0.5) * instability * 6;
        const yShake = (Math.random() - 0.5) * instability * 6;

        const bodyGrad = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.3, 0, cx, cy, radius);
        bodyGrad.addColorStop(0, hexToRgba(colors.main, 0.9));
        bodyGrad.addColorStop(1, hexToRgba(colors.dark, 0.8));

        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.arc(cx + xShake, cy + yShake, radius, 0, Math.PI * 2);
        ctx.fill();

        // 3. Nucleus (The "Star")
        const nucleusSize = radius * (isAnticipating ? 0.45 : 0.35);
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = '#FFFFFF';
        ctx.shadowBlur = isAnticipating ? 30 : 15;

        ctx.beginPath();
        ctx.arc(cx + xShake, cy + yShake, nucleusSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // 4. Energy Ring (Stroke)
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = isAnticipating ? 3 : 1.5;
        ctx.beginPath();
        ctx.arc(cx + xShake, cy + yShake, radius * 1.05, 0, Math.PI * 2);
        if (state === 'unstable' || state === 'fading') {
            ctx.setLineDash([5, 5]); // Dashed if decaying
        }
        ctx.stroke();
        ctx.setLineDash([]); // Reset

        ctx.restore();
    };

    // Mapping Categories to Colors (Same as NetworkCanvas)
    const CATEGORY_COLORS = {
        'Cognition': '#38BDF8',       // Blue
        'Emotion': '#F472B6',        // Pink
        'Motivation': '#F59E0B',      // Amber
        'Personality': '#A78BFA',     // Purple
        'Sociality': '#34D399',       // Green
        'Biology': '#EF4444',         // Red
        'Metacognition': '#64748B'    // Slate
    };

    const state = getDecayState(); // Called inside render mostly

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const currentState = getDecayState();

        let time = 0;

        const render = () => {
            time += isAnticipating ? 0.05 : 0.02; // Slower time step for breathing
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const cx = canvas.width / 2;
            const cy = canvas.height / 2;

            let radius = 120;
            let opacity = 1;
            let instability = 0;

            // Determine Base Color from Category
            const baseColor = CATEGORY_COLORS[habit.category] || CATEGORY_COLORS['Cognition'];
            let colors = {
                main: baseColor,
                dark: baseColor // Simplified, maybe adjust brightness if needed
            };

            switch (currentState) {
                case 'reinforced':
                    radius += Math.sin(time) * (isAnticipating ? 10 : 5);
                    break;
                case 'unstable': // Day 1 Decay
                    radius += Math.sin(time * 3) * 3;
                    instability = 1;
                    colors.main = '#F59E0B'; // Warning Amber overrides category? Or blend? Let's use amber for warning.
                    break;
                case 'fading': // Day 2 Decay
                    opacity = 0.6;
                    radius *= 0.8;
                    instability = 0.5;
                    colors.main = '#64748B'; // Greyed out
                    break;
                case 'collapsed':
                case 'seed':
                    opacity = 0.4;
                    radius = 40;
                    colors.main = '#334155';
                    break;
            }

            // Anticipation Effect
            if (isAnticipating) {
                // Brighten or Shift color
            }

            drawCell(ctx, cx, cy, radius, opacity, colors, instability);

            animationRef.current = requestAnimationFrame(render);
        };

        const handleResize = () => {
            canvas.width = canvas.parentElement.clientWidth;
            canvas.height = canvas.parentElement.clientHeight;
        };
        window.addEventListener('resize', handleResize);
        handleResize(); // Init size
        render();

        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationRef.current);
        };
    }, [habit, simulatedDate, isAnticipating]);

    return <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />;
};

export default HabitCellCanvas;
