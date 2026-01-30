import React, { useRef, useEffect, useState } from 'react';
import { audio } from '../Audio/SynthEngine';
import { calculateStreak } from '../../logic/HabitEngine';

// --- CONSTANTS: THE 7 FACULTIES ---
const FACULTIES = [
    { id: 'cognition', label: 'Cognition', color: '#00f0ff', x: 0, y: -250 },      // Cyan (Top)
    { id: 'emotion', label: 'Emotion', color: '#d946ef', x: 230, y: -100 },       // Fuchsia (Top Right)
    { id: 'motivation', label: 'Motivation', color: '#f97316', x: 230, y: 150 },  // Orange (Bottom Right)
    { id: 'personality', label: 'Personality', color: '#f59e0b', x: 0, y: 280 },  // Amber (Bottom)
    { id: 'sociality', label: 'Sociality', color: '#10b981', x: -230, y: 150 },   // Emerald (Bottom Left)
    { id: 'biology', label: 'Biology', color: '#ef4444', x: -230, y: -100 },      // Red (Top Left)
    { id: 'metacognition', label: 'Metacognition', color: '#a8a29e', x: 0, y: 0 } // Silver (Center Core)
];

// Helper: Map Habit to Faculty
const mapHabitToFaculty = (habit) => {
    const text = (habit.name + ' ' + (habit.category || '')).toLowerCase();

    if (text.includes('meditat') || text.includes('focus') || text.includes('read') || text.includes('study')) return 'cognition';
    if (text.includes('journal') || text.includes('mood') || text.includes('gratitude')) return 'emotion';
    if (text.includes('run') || text.includes('gym') || text.includes('walk') || text.includes('sleep') || text.includes('water') || text.includes('drink')) return 'biology';
    if (text.includes('friend') || text.includes('family') || text.includes('talk') || text.includes('social')) return 'sociality';
    if (text.includes('plan') || text.includes('review') || text.includes('reflect')) return 'metacognition';

    return 'motivation'; // Default fallback
};

const NetworkCanvas = ({ habits, totalXP = 0, currentStage, onComplete, onTimeTravel, onOpenDetail }) => {
    const canvasRef = useRef(null);

    // Camera & Transform
    const viewRef = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2, scale: 0.3 }); // Start MACRO
    const targetViewRef = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2, scale: 0.3 });
    const isDraggingRef = useRef(false);
    const lastMouseRef = useRef({ x: 0, y: 0 });
    // Touch Physics
    const touchRef = useRef({ lastDist: 0, isPinching: false });

    // Physics Assets
    const starsRef = useRef([]); // Macro: The Globular Cluster Particles
    const facultyNodesRef = useRef([]); // Meso: The 7 Big Nodes
    const habitNodesRef = useRef([]); // Micro: The Orbiting Habits
    const messengersRef = useRef([]); // Kinetic: Thoughts traveling between nodes

    // State
    const [lodStage, setLodStage] = useState('MACRO'); // MACRO | MESO | MICRO
    const [hoveredId, setHoveredId] = useState(null);
    const [focusedFaculty, setFocusedFaculty] = useState(null);

    // --- 1. Initialize Simulation Data ---
    useEffect(() => {
        // A. Generate Macro Stars (The Brain Shape)
        const stars = [];
        const totalHistoryCount = habits.reduce((acc, h) => acc + (h.history ? h.history.length : 0), 0);
        const starCount = Math.max(3000, totalHistoryCount * 10); // More density for brain shape

        for (let i = 0; i < starCount; i++) {
            // Brain Shape Logic (Two Hemispheres)
            const isLeft = Math.random() > 0.5;
            const hemisphereOffset = isLeft ? -30 : 30; // Gap between lobes

            // Ellipsoid: x^2/a^2 + y^2/b^2 + z^2/c^2 <= 1
            // We use polar coords for distribution, then stretch
            const u = Math.random();
            const v = Math.random();
            const theta = 2 * Math.PI * u;
            const phi = Math.acos(2 * v - 1);
            // Base Sphere (Surface Weighted)
            // Push particles to surface for better silhouette: Math.pow(Math.random(), 0.1)
            const r = 200 * (0.4 + 0.6 * Math.pow(Math.random(), 0.2));

            let x = r * Math.sin(phi) * Math.cos(theta);
            let y = r * Math.sin(phi) * Math.sin(theta);
            let z = r * Math.cos(phi);

            // Sculpting into Brain Lobe
            x *= 0.7; // So narrow it clearly looks like two lobes
            y *= 0.95;
            z *= 1.3; // Elongated front-to-back

            // Apply Offset (Wider Gap)
            // If u < 0.5 (Left Hemisphere) else (Right)
            if (x < 0) x -= 40;
            else x += 40;

            // Flatten bottom slightly (Temporal lobes)
            if (y > 50) y *= 0.8;

            // Apply Offset
            x += hemisphereOffset;

            // Cerebellum / Brain Stem Hint (Tail)
            if (Math.random() < 0.1) {
                y += 100;
                z -= 50;
                x *= 0.5;
            }

            const randomFaculty = FACULTIES[Math.floor(Math.random() * FACULTIES.length)];

            // Hybrid Color: 85% White (Brain Matter), 15% Colored (Neural Sparks)
            const isColored = Math.random() > 0.85;
            const starColor = isColored ? randomFaculty.color : '#ffffff';

            stars.push({
                x, y,
                baseX: x, baseY: y,
                z,
                size: 0.2 + Math.random() * 1.5,
                color: starColor,
                phase: Math.random() * Math.PI * 2,
                type: 'star'
            });
        }
        starsRef.current = stars;

        // B. Generate Meso Faculty Nodes (Dynamic Sizing)
        facultyNodesRef.current = FACULTIES.map(f => {
            const count = habits.filter(h => mapHabitToFaculty(h) === f.id).length;
            const baseSize = 40;
            // Grow with habits: 40px base + 5px per habit (Max 85px)
            const dynamicRadius = Math.min(85, baseSize + count * 5);

            return {
                ...f,
                radius: dynamicRadius,
                baseX: f.x,
                baseY: f.y,
                habitCount: count
            };
        });

        // C. Generate Micro Habit Nodes
        const habitNodes = habits.map((h, i) => {
            const facultyId = mapHabitToFaculty(h);
            const faculty = FACULTIES.find(f => f.id === facultyId) || FACULTIES[0];

            return {
                ...h,
                facultyId,
                // Micro View Specifics (Relative to Faculty Center)
                angle: (i / habits.length) * Math.PI * 2,
                orbitRadius: 180 + Math.random() * 60,
                color: faculty.color,
                streak: calculateStreak(h.history),
                completedToday: h.completedToday
            };
        });
        habitNodesRef.current = habitNodes;

    }, [habits]);

    // Handle Resize
    useEffect(() => {
        const handleResize = () => {
            if (canvasRef.current) {
                const dpr = window.devicePixelRatio || 1;
                canvasRef.current.width = window.innerWidth * dpr;
                canvasRef.current.height = window.innerHeight * dpr;

                canvasRef.current.style.width = `${window.innerWidth}px`;
                canvasRef.current.style.height = `${window.innerHeight}px`;

                const ctx = canvasRef.current.getContext('2d');
                ctx.scale(dpr, dpr);
            }
        };
        window.addEventListener('resize', handleResize);
        handleResize();
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // --- 2. Render Loop ---
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let frameId;
        const dpr = window.devicePixelRatio || 1;

        const render = (timestamp) => {
            // 1. Camera Physics
            const lerp = 0.1;
            viewRef.current.x += (targetViewRef.current.x - viewRef.current.x) * lerp;
            viewRef.current.y += (targetViewRef.current.y - viewRef.current.y) * lerp;
            viewRef.current.scale += (targetViewRef.current.scale - viewRef.current.scale) * lerp;

            const view = viewRef.current;
            const scale = view.scale;

            // Determine LOD Stage
            let currentStage = 'MACRO';
            if (scale > 0.6 && scale <= 1.8) currentStage = 'MESO';
            if (scale > 1.8) currentStage = 'MICRO';

            if (currentStage !== lodStage) setLodStage(currentStage);

            // Clear
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            // 1. Deep Void Background (Ambient Depth)
            const bgGradient = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 0, canvas.width / 2, canvas.height / 2, canvas.width);
            bgGradient.addColorStop(0, '#0f0c29'); // Deep Navy/Purple Center
            bgGradient.addColorStop(1, '#000000'); // Absolute Black Edge
            ctx.fillStyle = bgGradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            const { x: camX, y: camY, scale: currentScale } = viewRef.current;

            // Camera Transform
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // Reset for DPI
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.scale(currentScale, currentScale);
            ctx.translate(-camX, -camY);

            // --- LAYER 1: MACRO (Globular Cluster) ---
            // Fade out slower: Visible until scale 1.2
            const macroOpacity = Math.max(0, 1 - (scale - 0.4) * 1.5);

            if (macroOpacity > 0.05) {
                ctx.globalAlpha = macroOpacity;
                ctx.globalCompositeOperation = 'lighter';

                // FIXED UNIVERSE: Rotation locked to 0 to prevent "drift" when zooming.
                const rotation = 0;
                // Neural Breathing: Rhythmic expansion like a lung/brain pulse (8s cycle)
                const breathing = 1 + 0.02 * Math.sin(timestamp * 0.0008);

                starsRef.current.forEach(star => {
                    // Y-Axis Rotation (Fixed)
                    const xRot = star.baseX * Math.cos(rotation) - star.z * Math.sin(rotation);
                    const zRot = star.z * Math.cos(rotation) + star.baseX * Math.sin(rotation);

                    // Apply Breathing
                    const x = xRot * breathing;
                    const y = star.baseY * breathing;
                    const z = zRot * breathing;

                    const scaleFactor = 250 / (250 + z);

                    const drawX = x * scaleFactor;
                    const drawY = y * scaleFactor;
                    const drawSize = star.size * scaleFactor;

                    if (drawSize > 0) {
                        ctx.beginPath();
                        ctx.arc(drawX, drawY, drawSize, 0, Math.PI * 2);
                        ctx.fillStyle = star.color;
                        ctx.fill();
                    }
                });

                // --- Synaptic Messengers (Thoughts Flowing) ---
                // Spawn Logic (Reduced frequency)
                if (Math.random() < 0.01) { // 1% chance per frame (Reduced from 5%)
                    const startNode = facultyNodesRef.current[Math.floor(Math.random() * facultyNodesRef.current.length)];
                    const endNode = facultyNodesRef.current[Math.floor(Math.random() * facultyNodesRef.current.length)];

                    if (startNode !== endNode) {
                        messengersRef.current.push({
                            sx: startNode.baseX, sy: startNode.baseY, sz: 0,
                            tx: endNode.baseX, ty: endNode.baseY, tz: 0,
                            progress: 0,
                            speed: 0.005 + Math.random() * 0.005, // Slower flow
                            color: startNode.color
                        });
                    }
                }

                // Update & Draw Messengers
                messengersRef.current = messengersRef.current.filter(m => m.progress < 1);
                messengersRef.current.forEach(m => {
                    m.progress += m.speed;

                    // Lerp Position (Base Coords)
                    const bx = m.sx + (m.tx - m.sx) * m.progress;
                    const by = m.sy + (m.ty - m.sy) * m.progress;
                    const bz = m.sz + (m.tz - m.sz) * m.progress; // Assuming nodes are at z=0 for now, but good for future 3D

                    // Apply Rotation & Breathing to match stars
                    const xRot = bx * Math.cos(rotation) - bz * Math.sin(rotation);
                    const zRot = bz * Math.cos(rotation) + bx * Math.sin(rotation);
                    const x = xRot * breathing;
                    const y = by * breathing;
                    const z = zRot * breathing;

                    const scaleFactor = 250 / (250 + z);
                    const drawX = x * scaleFactor;
                    const drawY = y * scaleFactor;

                    // Draw Messenger (Fast Streak)
                    ctx.fillStyle = m.color;
                    ctx.beginPath();
                    ctx.arc(drawX, drawY, 2 * scaleFactor, 0, Math.PI * 2);
                    ctx.fill();
                });

                // Cortex Scan UI (Context Aware)
                ctx.fillStyle = 'rgba(0, 240, 255, 0.4)';
                ctx.font = '400 12px "Courier New"';
                ctx.textAlign = 'right';
                // Scan line
                const scanY = (timestamp * 0.1) % canvas.height;
                ctx.fillStyle = `rgba(0, 240, 255, ${0.1 * Math.sin(timestamp * 0.005)})`;
                ctx.fillRect(0, scanY, canvas.width, 2);

                // Dynamic Text
                let statusText = "NEURAL ARCHITECTURE // SCANNING...";
                if (scale > 0.5) statusText = "DETECTING CORTICAL REGIONS...";
                if (hoveredId) statusText = `ANALYZING SYNAPSE ID: ${hoveredId.toString().slice(-4)}...`;

                ctx.fillStyle = 'rgba(0, 255, 255, 0.6)';
                ctx.fillText(statusText, canvas.width - 50, canvas.height - 50);

                ctx.globalCompositeOperation = 'source-over';
                ctx.globalAlpha = 1.0;
            }

            // --- LAYER 2: MESO (7 Faculties) ---
            // Fade In: Starts at 0.5, Full at 1.0
            // Fade Out: Starts at 1.6, Gone at 2.2
            let mesoOpacity = 0;
            if (scale > 0.5) {
                if (scale < 1.0) mesoOpacity = (scale - 0.5) * 2;
                else if (scale > 1.6) mesoOpacity = 1 - (scale - 1.6) * 1.7;
                else mesoOpacity = 1;
            }

            if (mesoOpacity > 0.05) {
                ctx.globalAlpha = mesoOpacity;

                // 1. Constellation Lines REMOVED (User Request: Clean Look)
                // lines removed...

                facultyNodesRef.current.forEach(node => {
                    // Kinetic Pulse: Larger nodes pulse slower but deeper, or faster?
                    // Let's make active nodes pulse with vitality.
                    const pulseSpeed = 0.001 + (node.habitCount * 0.0002);
                    const floatY = Math.sin(timestamp * pulseSpeed + node.x) * 5;
                    const dx = node.x;
                    const dy = node.y + floatY;

                    // Breathing Glow
                    const breathe = 1 + 0.1 * Math.sin(timestamp * (pulseSpeed * 2));
                    // Glow (Stronger for visibility)
                    const gradient = ctx.createRadialGradient(dx, dy, node.radius * 0.4, dx, dy, node.radius * 3.0 * breathe);
                    gradient.addColorStop(0, node.color);
                    gradient.addColorStop(1, 'transparent');

                    ctx.globalCompositeOperation = 'screen';
                    ctx.fillStyle = gradient;
                    ctx.beginPath();
                    ctx.arc(dx, dy, node.radius * 3.0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.globalCompositeOperation = 'source-over';

                    // Core
                    ctx.beginPath();
                    ctx.arc(dx, dy, node.radius, 0, Math.PI * 2);
                    ctx.fillStyle = '#050505'; // Darker core
                    ctx.fill();
                    ctx.lineWidth = 3; // Thicker border
                    ctx.strokeStyle = node.color;
                    ctx.stroke();

                    // Text (Polish)
                    ctx.shadowColor = node.color;
                    ctx.shadowBlur = 15;
                    ctx.fillStyle = '#ffffff';
                    ctx.font = '300 18px "Outfit"';
                    ctx.textAlign = 'center';
                    // Note: Canvas letter-spacing is manual or unsupported in older implementations, just font choice here
                    ctx.fillText(node.label.toUpperCase(), dx, dy + node.radius + 35);
                    ctx.shadowBlur = 0;
                });

                ctx.globalAlpha = 1.0;
            }

            // --- LAYER 3: MICRO (Neural Network) ---
            let microOpacity = 0;
            if (scale > 1.6) {
                microOpacity = Math.min(1, (scale - 1.6) * 1.5);
            }

            if (microOpacity > 0.05) {
                ctx.globalAlpha = microOpacity;

                // --- RENDER FACULTIES (Context-Aware Detail) ---

                // 1. Find the Closest Faculty to the View Center
                let closestFaculty = null;
                let minDistance = Infinity;

                facultyNodesRef.current.forEach(f => {
                    const dist = Math.sqrt((f.x - viewRef.current.x) ** 2 + (f.y - viewRef.current.y) ** 2);
                    if (dist < minDistance) {
                        minDistance = dist;
                        closestFaculty = f;
                    }
                });

                facultyNodesRef.current.forEach(faculty => {
                    const cx = faculty.x;
                    const cy = faculty.y;

                    // Only render details if this is the closest faculty AND we are zoomed in enough
                    // This creates the "Applied only to the desired category" effect
                    const isFocused = (faculty === closestFaculty) && (scale > 1.6); // Visual Threshold

                    // Connections (only if focused)


                    // Central Node (Faculty Core)
                    // Always draw core, but maybe fade non-focused ones slightly?
                    // --- Faculty Glow (Gradient) ---
                    const glowRadius = isFocused ? 120 : 80;
                    const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, glowRadius);
                    grad.addColorStop(0, faculty.color);
                    grad.addColorStop(1, 'rgba(0,0,0,0)');

                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
                    ctx.fill();

                    // --- Faculty Core ---
                    ctx.beginPath();
                    ctx.arc(cx, cy, 70, 0, Math.PI * 2);
                    ctx.fillStyle = isFocused ? faculty.color : insertOpacity(faculty.color, 0.3);
                    ctx.fill();

                    // Text Label
                    if (isFocused || scale < 1.6) { // Show labels always unless very zoomed in on another? No, simplest logic:
                        ctx.fillStyle = isFocused ? '#fff' : 'rgba(255,255,255,0.4)';
                        ctx.font = '600 28px Outfit';
                        ctx.textAlign = 'center';
                        ctx.fillText(faculty.label, cx, cy + 110);
                    }

                    // Habits Nodes (Only if focused)
                    if (isFocused) {
                        const activeHabits = habitNodesRef.current.filter(h => h.facultyId === faculty.id);
                        activeHabits.forEach(h => {
                            const isHovered = (hoveredId === h.id);
                            const pulsing = Math.sin(timestamp * 0.005 + h.angle) * 2;

                            ctx.beginPath();
                            ctx.arc(h.x, h.y, (isHovered ? 28 : 18) + pulsing, 0, Math.PI * 2);
                            ctx.fillStyle = h.completedToday ? '#111' : h.color;
                            ctx.fill();

                            ctx.lineWidth = 2;
                            ctx.strokeStyle = h.completedToday ? '#333' : h.color;
                            ctx.stroke();

                            if (scale > 2.2) {
                                ctx.fillStyle = isHovered ? '#fff' : 'rgba(255,255,255,0.7)';
                                ctx.font = isHovered ? '400 14px Outfit' : '300 12px Outfit';
                                ctx.fillText(h.name, h.x, h.y + 45);
                            }
                        });
                    }
                });

                ctx.globalAlpha = 1.0;
            }

            frameId = requestAnimationFrame(render);
        };

        frameId = requestAnimationFrame(render);
        return () => cancelAnimationFrame(frameId);
    }, [lodStage, focusedFaculty, hoveredId]);

    // --- 3. Interaction Logic ---
    const screenToWorld = (sx, sy) => {
        const view = viewRef.current;
        return {
            x: (sx - view.x) / view.scale,
            y: (sy - view.y) / view.scale
        };
    };

    const getTouchDist = (touches) => {
        const dx = touches[0].clientX - touches[1].clientX;
        const dy = touches[0].clientY - touches[1].clientY;
        return Math.sqrt(dx * dx + dy * dy);
    };

    const handlePointerDown = (e) => {
        isDraggingRef.current = true;
        lastMouseRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleTouchStart = (e) => {
        if (e.touches.length === 2) {
            touchRef.current.isPinching = true;
            touchRef.current.lastDist = getTouchDist(e.touches);
            isDraggingRef.current = false;
        } else if (e.touches.length === 1) {
            isDraggingRef.current = true;
            lastMouseRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
    };

    const handleTouchMove = (e) => {
        // e.preventDefault(); // Active listener can't preventDefault in some browsers, handled in CSS touch-action

        if (touchRef.current.isPinching && e.touches.length === 2) {
            // PINCH
            const newDist = getTouchDist(e.touches);
            const scaleFactor = newDist / touchRef.current.lastDist;

            const newScale = targetViewRef.current.scale * scaleFactor;
            targetViewRef.current.scale = Math.max(0.2, Math.min(4.0, newScale));

            touchRef.current.lastDist = newDist; // Update dist for smooth continuous zoom
        } else if (isDraggingRef.current && e.touches.length === 1) {
            // DRAG
            const dx = e.touches[0].clientX - lastMouseRef.current.x;
            const dy = e.touches[0].clientY - lastMouseRef.current.y;
            targetViewRef.current.x += dx;
            targetViewRef.current.y += dy;
            viewRef.current.x += dx;
            viewRef.current.y += dy;
            lastMouseRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
    };

    const handleTouchEnd = (e) => {
        if (touchRef.current.isPinching && e.touches.length < 2) {
            touchRef.current.isPinching = false;
        }
        if (e.touches.length === 0) {
            isDraggingRef.current = false;
        }
    };

    const handlePointerUp = (e) => {
        isDraggingRef.current = false;
        const dx = e.clientX - lastMouseRef.current.x;
        const dy = e.clientY - lastMouseRef.current.y;
        if (Math.abs(dx) < 5 && Math.abs(dy) < 5) {
            handleClick(e.clientX, e.clientY);
        }
    };

    const handleClick = (cx, cy) => {
        const { x, y } = screenToWorld(cx, cy);
        const scale = viewRef.current.scale;

        // Audio feedback
        if (audio.playHover) audio.playHover();

        // NO AUTO-ZOOM (User Request)
        // Click interaction is ONLY for functional actions in Micro View, or selecting a Faculty in Meso (without zooming).

        if (scale > 0.6 && scale <= 1.8) {
            // Meso Click (Faculty Limit)
            const clickedFaculty = facultyNodesRef.current.find(f => {
                const dist = Math.sqrt((x - f.x) ** 2 + (y - f.y) ** 2);
                return dist < f.radius + 20;
            });

            if (clickedFaculty) {
                setFocusedFaculty(clickedFaculty);
                // No Zoom, just focus state
            }
        }
        else if (scale > 1.8) {
            // Micro Click (Habit Completion)
            const targetFaculty = focusedFaculty || FACULTIES[6];
            const activeHabits = habitNodesRef.current.filter(h => h.facultyId === targetFaculty.id);

            const clickedHabit = activeHabits.find(h => {
                const dist = Math.sqrt((x - h.x) ** 2 + (y - h.y) ** 2);
                return dist < 30; // 30px hit radius
            });

            if (clickedHabit) {
                if (!clickedHabit.completedToday) {
                    onComplete(clickedHabit.id);
                } else {
                    onOpenDetail(clickedHabit.id);
                }
            }
        }
    };

    // Mouse Wheel Zoom
    const handleWheel = (e) => {
        e.preventDefault();

        const zoomSensitivity = 0.0015;
        const delta = -e.deltaY * zoomSensitivity;



        const currentTargetScale = targetViewRef.current.scale;
        const newScale = Math.max(0.2, Math.min(4.0, currentTargetScale * (1 + delta)));

        // Simple Center Zoom: We just change the scale.
        // The Camera Center remains fixed at its current world position.
        targetViewRef.current = {
            ...targetViewRef.current,
            scale: newScale
        };
        const newTargetX = worldX - screenDx / newScale;

    };

    const handlePointerMove = (e) => {
        if (isDraggingRef.current) {
            const dx = e.clientX - lastMouseRef.current.x;
            const dy = e.clientY - lastMouseRef.current.y;

            // Natural Drag: Content follows mouse (Inverted Camera Move)
            viewRef.current.x -= dx;
            viewRef.current.y -= dy;
            targetViewRef.current.x -= dx;
            targetViewRef.current.y -= dy;

            lastMouseRef.current = { x: e.clientX, y: e.clientY };
            return;
        }

        // Hover Logic
        const { x, y } = screenToWorld(e.clientX, e.clientY);
        const scale = viewRef.current.scale;

        if (scale > 1.8) {
            const targetFaculty = focusedFaculty || FACULTIES[6];
            const activeHabits = habitNodesRef.current.filter(h => h.facultyId === targetFaculty.id);
            const found = activeHabits.find(h => Math.sqrt((x - h.x) ** 2 + (y - h.y) ** 2) < 30);

            if (found && found.id !== hoveredId) {
                setHoveredId(found.id);
                canvasRef.current.style.cursor = 'pointer';
            } else if (!found && hoveredId) {
                setHoveredId(null);
                canvasRef.current.style.cursor = 'grab';
            }
        }
    };



    return (
        <canvas
            ref={canvasRef}
            onMouseDown={handlePointerDown}
            onMouseMove={handlePointerMove}
            onMouseUp={handlePointerUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onWheel={handleWheel}
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: '#000000',
                cursor: 'grab',
                touchAction: 'none'
            }}
        />
    );
};

export default NetworkCanvas;
