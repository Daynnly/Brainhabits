import React, { useEffect, useRef } from 'react'

const NeuralBackground = () => {
    const canvasRef = useRef(null)

    useEffect(() => {
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        let animationFrameId
        let particles = []

        const resize = () => {
            canvas.width = window.innerWidth
            canvas.height = window.innerHeight
            initParticles()
        }

        const initParticles = () => {
            particles = []
            const particleCount = Math.floor((window.innerWidth * window.innerHeight) / 15000)
            for (let i = 0; i < particleCount; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 0.5,
                    vy: (Math.random() - 0.5) * 0.5,
                    size: Math.random() * 2 + 1
                })
            }
        }

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height)

            // Draw connections
            ctx.lineWidth = 0.5
            for (let i = 0; i < particles.length; i++) {
                const p1 = particles[i]
                p1.x += p1.vx
                p1.y += p1.vy

                if (p1.x < 0 || p1.x > canvas.width) p1.vx *= -1
                if (p1.y < 0 || p1.y > canvas.height) p1.vy *= -1

                ctx.fillStyle = 'rgba(100, 200, 255, 0.5)'
                ctx.beginPath()
                ctx.arc(p1.x, p1.y, p1.size, 0, Math.PI * 2)
                ctx.fill()

                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j]
                    const dx = p1.x - p2.x
                    const dy = p1.y - p2.y
                    const distance = Math.sqrt(dx * dx + dy * dy)

                    if (distance < 150) {
                        ctx.strokeStyle = `rgba(100, 200, 255, ${0.1 * (1 - distance / 150)})`
                        ctx.beginPath()
                        ctx.moveTo(p1.x, p1.y)
                        ctx.lineTo(p2.x, p2.y)
                        ctx.stroke()
                    }
                }
            }

            animationFrameId = requestAnimationFrame(draw)
        }

        window.addEventListener('resize', resize)
        resize()
        draw()

        return () => {
            window.removeEventListener('resize', resize)
            cancelAnimationFrame(animationFrameId)
        }
    }, [])

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 0,
                opacity: 0.3,
                pointerEvents: 'none'
            }}
        />
    )
}

export default NeuralBackground
