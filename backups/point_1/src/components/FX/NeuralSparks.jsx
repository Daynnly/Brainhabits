import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';

const NeuralSparks = forwardRef((props, ref) => {
    const canvasRef = useRef(null);
    const particlesRef = useRef([]);
    const animationRef = useRef(null);

    useImperativeHandle(ref, () => ({
        trigger: () => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            const rect = canvas.getBoundingClientRect();
            spawnSparks(rect.width / 2, rect.height / 2);
        }
    }));

    const spawnSparks = (x, y) => {
        // Spawn 80 electric sparks
        for (let i = 0; i < 80; i++) {
            particlesRef.current.push(createSpark(x, y));
        }
        if (!animationRef.current) loop();
    };

    const createSpark = (x, y) => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 10;
        return {
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            history: [{ x, y }], // Trail
            maxLength: 5 + Math.random() * 10,
            color: `hsl(${200 + Math.random() * 60}, 100%, 70%)`, // Electric Blue/Purple
            life: 1.0,
            decay: 0.02 + Math.random() * 0.03,
            width: 1 + Math.random() * 2
        };
    };

    const loop = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        // Trail effect usually requires clear with opacity, but for sparks we want crisp clears
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particlesRef.current.forEach(p => {
            // Update Position
            p.x += p.vx;
            p.y += p.vy;
            p.life -= p.decay;

            // Friction/Gravity
            p.vx *= 0.92;
            p.vy *= 0.92;
            p.vy += 0.1; // Gentle gravity

            // Update Trail
            p.history.push({ x: p.x, y: p.y });
            if (p.history.length > p.maxLength) p.history.shift();

            // Draw Bolt
            if (p.history.length > 1) {
                ctx.beginPath();
                ctx.moveTo(p.history[0].x, p.history[0].y);
                for (let i = 1; i < p.history.length; i++) {
                    // Add jitter for electricity
                    const jitter = (Math.random() - 0.5) * 2;
                    ctx.lineTo(p.history[i].x + jitter, p.history[i].y + jitter);
                }

                ctx.strokeStyle = p.color;
                ctx.lineWidth = p.width * p.life;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';

                // Glow
                ctx.shadowBlur = 10;
                ctx.shadowColor = p.color;

                ctx.globalAlpha = p.life;
                ctx.stroke();

                // Reset shadow
                ctx.shadowBlur = 0;
            }
        });

        // Cleanup
        particlesRef.current = particlesRef.current.filter(p => p.life > 0);

        if (particlesRef.current.length > 0) {
            animationRef.current = requestAnimationFrame(loop);
        } else {
            animationRef.current = null;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    };

    useEffect(() => {
        const handleResize = () => {
            if (canvasRef.current) {
                canvasRef.current.width = window.innerWidth;
                canvasRef.current.height = window.innerHeight;
            }
        };
        window.addEventListener('resize', handleResize);
        handleResize();
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'fixed',
                top: 0, left: 0,
                width: '100%', height: '100%',
                pointerEvents: 'none',
                zIndex: 9999
            }}
        />
    );
});

export default NeuralSparks;
