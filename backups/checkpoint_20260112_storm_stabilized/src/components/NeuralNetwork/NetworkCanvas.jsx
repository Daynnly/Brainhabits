import React, { useRef, useEffect, useState } from 'react';
import { audio } from '../Audio/SynthEngine';
import { calculateStreak } from '../../logic/HabitEngine';
import { FACULTIES, mapHabitToFaculty } from '../../logic/Faculties';

const NetworkCanvas = ({ habits, totalXP = 0, currentStage, onComplete, onTimeTravel, onOpenDetail, categoryFilter }) => {
    const canvasRef = useRef(null);

    // Camera & Transform
    const viewRef = useRef({ x: 0, y: 0, scale: 0.3 }); // Start MACRO
    const targetViewRef = useRef({ x: 0, y: 0, scale: 0.3 });
    const isDraggingRef = useRef(false);
    const lastMouseRef = useRef({ x: 0, y: 0 });
    // Touch Physics
    const touchRef = useRef({ lastDist: 0, isPinching: false });

    // Physics Assets
    const starsRef = useRef([]); // Macro: Combined Stars + Habits
    const cortexNodesRef = useRef([]); // Super Macro Points
    const cortexEdgesRef = useRef([]); // Super Macro Lines
    const shockwavesRef = useRef([]); // Interactive Shockwaves




    // State
    const [lodStage, setLodStage] = useState('MACRO'); // MACRO | MESO | MICRO

    // --- 1. Initialize Simulation Data ---
    useEffect(() => {
        // Helper: Define Brain Shape (Side Profile)
        const isPointInBrain = (mx, my) => {
            const scaleFactor = 2.0;
            const x = mx / scaleFactor;
            const y = my / scaleFactor;
            const xx = x;
            const yy = y + 20;

            const inMain = ((xx - 20) ** 2) / (280 ** 2) + ((yy + 30) ** 2) / (220 ** 2) < 1;
            const inFrontalLower = ((xx + 150) ** 2 + (yy - 80) ** 2) < 110 ** 2;
            const inCerebellum = ((xx - 180) ** 2 + (yy - 160) ** 2) < 90 ** 2;
            const inStem = (Math.abs(xx - 60) < 35 && yy > 150 && yy < 320);
            const cutTemporal = ((xx - 50) ** 2 + (yy - 200) ** 2) < 80 ** 2;

            return (inMain || inFrontalLower || inCerebellum || inStem) && !cutTemporal;
        };

        // A. Generate Stars (The Universe)
        // PHASE 35: DATA SYNC -> Habits are Stars
        const stars = [];
        const genBounds = 1600;

        // 1. Generate "Habit Stars" (Colored by Category)
        const today = new Date();
        habits.forEach((habit, index) => {
            // Determine Faculty FIRST for clustering
            // Use explicit faculty from data if available, else map by category
            const facultyId = habit.faculty || mapHabitToFaculty(habit);
            const faculty = FACULTIES.find(f => f.id === facultyId) || FACULTIES[0];

            let attempts = 0;
            let x, y, z;
            const spread = 180; // Cluster Radius

            while (attempts < 100) {
                // Generate Gaussian-ish spread around faculty center
                const r = spread * Math.sqrt(Math.random());
                const theta = Math.random() * 2 * Math.PI;

                // 2D Cluster offset
                const offsetX = r * Math.cos(theta);
                const offsetY = r * Math.sin(theta) * 0.8; // Flatten slightly y-axis

                x = faculty.x + offsetX;
                y = faculty.y + offsetY;

                if (isPointInBrain(x, y)) {
                    // Z-depth: Random within cluster thickness
                    z = (Math.random() - 0.5) * spread * 1.5;
                    break;
                }
                attempts++;
            }
            if (attempts >= 100) return; // Skip if can't place

            // Calculate Evolution Stage
            const created = new Date(habit.createdAt);
            const ageDays = (today - created) / (1000 * 60 * 60 * 24);
            let stage = 1;
            if (ageDays >= 60) stage = 4;
            else if (ageDays >= 30) stage = 3;
            else if (ageDays >= 7) stage = 2;

            // Size based on Stage (Boosted for Visibility)
            let baseSize = 1.5; // Was 1.0
            if (stage === 1) baseSize = 1.2; // Was 0.8
            if (stage === 2) baseSize = 1.8; // Was 1.2
            if (stage === 3) baseSize = 2.4; // Was 1.6
            if (stage === 4) baseSize = 3.0; // Was 2.2

            stars.push({
                x, y,
                baseX: x, baseY: y,
                z,
                size: baseSize + Math.random() * 0.4,
                color: faculty.color,
                phase: Math.random() * Math.PI * 2, // Blink phase
                type: 'habit',
                habitData: habit,
                facultyId: facultyId,
                stage: stage, // 1, 2, 3, 4
                pulse: 0.0, // Heartbeat Reaction
                pulseDecay: 0.0,
                // Organic Drift Parameters (Tuned for Calmness)
                driftSpeed: 0.00005 + Math.random() * 0.0001, // Very slow drift
                driftPhase: Math.random() * Math.PI * 2,
                driftAmp: 2 + Math.random() * 3 // Subtle movement
            });
        });

        // 2. Generate "Atmospheric Dust" (Filler Stars)
        // DENSITY BOOST: 4000 to create a rich, colorful nebula map of the brain
        let attempts = 0;
        while (stars.length < 4000 && attempts < 40000) {
            attempts++;
            const x = (Math.random() - 0.5) * genBounds;
            const y = (Math.random() - 0.5) * genBounds * 0.9;
            const z = (Math.random() - 0.5) * genBounds * 1.5; // Deeper Z field

            if (isPointInBrain(x, y)) {
                // CATEGORY MAPPING: Find nearest faculty to color this dust particle
                let closestFaculty = null;
                let minDist = Infinity;

                FACULTIES.forEach(f => {
                    const dx = x - f.x;
                    const dy = y - f.y;
                    const d = Math.sqrt(dx * dx + dy * dy);
                    if (d < minDist) {
                        minDist = d;
                        closestFaculty = f;
                    }
                });

                // Default color if something fails (fallback to blue dust)
                let dustColor = 'rgba(200, 220, 255, 0.1)';

                if (closestFaculty) {
                    // Convert Hex to RGB for transparency
                    // Assuming hex format #RRGGBB
                    const r = parseInt(closestFaculty.color.slice(1, 3), 16);
                    const g = parseInt(closestFaculty.color.slice(3, 5), 16);
                    const b = parseInt(closestFaculty.color.slice(5, 7), 16);
                    // Varied opacity for organic feel
                    const alpha = 0.05 + Math.random() * 0.15;
                    dustColor = `rgba(${r}, ${g}, ${b}, ${alpha})`;
                }

                stars.push({
                    x, y,
                    baseX: x, baseY: y,
                    z,
                    size: 0.05 + Math.random() * 0.6,
                    color: dustColor,
                    phase: Math.random() * Math.PI * 2,
                    type: 'filler',
                    // Organic Drift Parameters
                    driftSpeed: 0.00002 + Math.random() * 0.00005,
                    driftPhase: Math.random() * Math.PI * 2,
                    driftAmp: 1 + Math.random() * 2,
                    facultyId: closestFaculty ? closestFaculty.id : null // Store for filtering later if needed
                });
            }
        }
        starsRef.current = stars;

        // D. Generate Super Macro Brain Structure (Wireframe) - Kept for context
        const generateBrainStructure = () => {
            const points = [];
            const edges = [];
            const bounds = { minX: -1000, maxX: 1000, minY: -800, maxY: 800 };
            const numPoints = 1200;

            let attempts = 0;
            while (points.length < numPoints && attempts < 25000) {
                attempts++;
                const x = (Math.random() * (bounds.maxX - bounds.minX) + bounds.minX);
                const y = (Math.random() * (bounds.maxY - bounds.minY) + bounds.minY);

                if (isPointInBrain(x, y)) {
                    const depthScale = 2.0;
                    points.push({ x, y, z: (Math.random() - 0.5) * 200 * depthScale });
                }
            }

            points.forEach((p1, idx) => {
                let neighbors = [];
                for (let i = 0; i < points.length; i++) {
                    if (idx === i) continue;
                    const p2 = points[i];
                    if (Math.abs(p1.x - p2.x) > 150 || Math.abs(p1.y - p2.y) > 150) continue;
                    const dist = Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
                    if (dist < 100) {
                        neighbors.push({ idx: i, dist });
                    }
                }
                neighbors.sort((a, b) => a.dist - b.dist);
                neighbors.slice(0, 2).forEach(n => {
                    if (n.idx > idx) {
                        edges.push({ p1, p2: points[n.idx] });
                    }
                });
            });

            cortexNodesRef.current = points;
            cortexEdgesRef.current = edges;
        };
        generateBrainStructure();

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
        let lastTime = 0; // For Delta Time

        const render = (timestamp) => {
            if (!lastTime) lastTime = timestamp;
            const deltaTime = timestamp - lastTime;
            lastTime = timestamp;

            try {

                // 1. Camera Physics
                const lerp = 0.1;
                viewRef.current.x += (targetViewRef.current.x - viewRef.current.x) * lerp;
                viewRef.current.y += (targetViewRef.current.y - viewRef.current.y) * lerp;
                viewRef.current.scale += (targetViewRef.current.scale - viewRef.current.scale) * lerp;

                const view = viewRef.current;
                const scale = view.scale;

                // Simplified LOD: Only Update State for Debug/Logic
                let newStage = 'MACRO';
                if (scale > 2.5) newStage = 'MICRO';
                else if (scale > 0.8) newStage = 'MESO';

                if (newStage !== lodStage) setLodStage(newStage);

                // --- STORM LOGIC (Weather System) ---
                try {
                    if (!activeCategoryFilter && scale < 1.5) {
                        const storm = stormRef.current;

                        // 1. Trigger
                        if (!storm.active && Math.random() < 0.005) {
                            if (!FACULTIES || FACULTIES.length === 0) return; // Safety Guard

                            const randomFaculty = FACULTIES[Math.floor(Math.random() * FACULTIES.length)];
                            storm.active = true;
                            storm.facultyId = randomFaculty.id;
                            storm.life = 1.0;
                            storm.intensity = 0.8 + Math.random() * 0.4;

                            // Generate Bolts
                            storm.bolts = [];
                            const numBolts = Math.floor(2 + Math.random() * 3);
                            for (let i = 0; i < numBolts; i++) {
                                const fx = randomFaculty.x + (Math.random() - 0.5) * 200;
                                const fy = randomFaculty.y + (Math.random() - 0.5) * 200;
                                const tx = fx + (Math.random() - 0.5) * 150;
                                const ty = fy + (Math.random() - 0.5) * 150;
                                storm.bolts.push({
                                    p1: { x: fx, y: fy, z: (Math.random() - 0.5) * 100 },
                                    p2: { x: tx, y: ty, z: (Math.random() - 0.5) * 100 },
                                    life: 1.0,
                                    maxLife: 0.5 + Math.random() * 0.5
                                });
                            }
                        }

                        // 2. Process
                        if (storm.active) {
                            storm.life -= 0.005;
                            if (storm.life <= 0) {
                                storm.active = false;
                                storm.bolts = [];
                            }
                        }
                    } else {
                        stormRef.current.active = false;
                    }
                } catch (err) {
                    console.error("Render Loop Error:", err);
                }



                // Clear
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.globalAlpha = 1.0;
                ctx.globalCompositeOperation = 'source-over';

                // Prop Mapping
                const activeCategoryFilter = categoryFilter;

                // ATMOSPHERE: Deep Abyss Gradient
                const bgGradient = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 0, canvas.width / 2, canvas.height / 2, canvas.width);
                bgGradient.addColorStop(0, '#0f172a'); // Slate 900 (Dark Blue-Grey)
                bgGradient.addColorStop(0.6, '#020617'); // Slate 950
                bgGradient.addColorStop(1, '#000000');
                ctx.fillStyle = bgGradient;
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                const { x: camX, y: camY, scale: currentScale } = viewRef.current;
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                ctx.translate(canvas.width / (2 * dpr), canvas.height / (2 * dpr));
                ctx.scale(currentScale, currentScale);
                ctx.translate(-camX, -camY);

                const rotation = 0;

                // "Sympathetic Resonance" Base Breath
                const globalBreath = 1 + 0.005 * Math.sin(timestamp * 0.0005);

                // Helper: 3D Projection to 2D
                const project3D = (star) => {
                    const xRot = star.baseX * Math.cos(rotation) - star.z * Math.sin(rotation);
                    const zRot = star.z * Math.cos(rotation) + star.baseX * Math.sin(rotation);
                    const x = xRot * globalBreath;
                    const y = star.baseY * globalBreath;
                    const z = zRot * globalBreath * depthInfluence;
                    const scaleFactor = 250 / (250 + z);

                    return {
                        x: x * scaleFactor,
                        y: y * scaleFactor,
                        scale: scaleFactor,
                        z: z // Return Z for depth calc
                    };
                };

                // Calculate current visible depth range approx
                // Simple depth cue: scale factor itself is a good proxy for Z-distance

                // --- LAYER 1: BRAIN WIREFRAME (Visible < 0.6) ---
                if (scale < 0.6) {
                    const wireframeOpacity = Math.min(1, (0.6 - scale) * 2.5);
                    if (wireframeOpacity > 0.05 && !activeCategoryFilter) {
                        ctx.globalAlpha = wireframeOpacity * 0.4; // DIMMED WIREFRAME (was 0.9) to let habits shine
                        ctx.lineWidth = 1.0;
                        ctx.strokeStyle = 'rgba(0, 200, 255, 0.4)';

                        const transformPoint = (p) => {
                            let px = p.x * globalBreath;
                            let py = p.y * globalBreath;
                            const wave = Math.sin(py * 0.002 + timestamp * 0.001) * 10;
                            px += wave;
                            return { x: px, y: py };
                        };

                        ctx.beginPath();
                        cortexEdgesRef.current.forEach(edge => {
                            const p1 = transformPoint(edge.p1);
                            const p2 = transformPoint(edge.p2);
                            ctx.moveTo(p1.x, p1.y);
                            ctx.lineTo(p2.x, p2.y);
                        });
                        ctx.stroke();

                        ctx.fillStyle = '#00ffff';
                        ctx.beginPath();
                        cortexNodesRef.current.forEach(p => {
                            const pt = transformPoint(p);
                            ctx.moveTo(pt.x + 2, pt.y);
                            ctx.arc(pt.x, pt.y, 2, 0, Math.PI * 2);
                        });
                        ctx.fill();
                    }
                }

                // --- LAYER 2: SHOCKWAVES ---
                // Render shockwaves behind stars for glow effect
                ctx.globalCompositeOperation = 'lighter';
                shockwavesRef.current = shockwavesRef.current.filter(wave => {
                    wave.progress += deltaTime / wave.duration;
                    if (wave.progress >= 1) return false;

                    const opacity = 1 - wave.progress; // Fade out
                    const size = wave.maxSize * (Math.sin(wave.progress * Math.PI / 2)); // Ease out

                    ctx.globalAlpha = opacity * 0.4;
                    ctx.fillStyle = wave.color;
                    ctx.beginPath();
                    ctx.arc(wave.x, wave.y, size, 0, Math.PI * 2);
                    ctx.fill();

                    // Ring
                    ctx.strokeStyle = wave.color;
                    ctx.lineWidth = 2 * (1 - wave.progress);
                    ctx.beginPath();
                    ctx.arc(wave.x, wave.y, size * 0.9, 0, Math.PI * 2);
                    ctx.stroke();

                    return true;
                });


                // --- LAYER 3: UNIVERSE (Stars + Habits) ---
                // Persistent Visibility
                ctx.globalAlpha = 1.0;
                // VISIBILITY FIX: Use 'source-over' instead of 'lighter' to ensure habits are solid
                // 'lighter' can result in faint colors against dark backgrounds or when overlaid
                ctx.globalCompositeOperation = 'source-over';

                // Flattening for Brain Containment
                const depthInfluence = Math.min(1, Math.max(0, (scale - 0.4) * 3));

                starsRef.current.forEach(star => {
                    // Apply Pulse Logic (Legacy Click Pulse)
                    if (star.type === 'habit' && star.pulse > 0.01) {
                        star.pulse *= 0.92; // Fast decay
                    } else {
                        star.pulse = 0;
                    }

                    // FILTER & RESONANCE LOGIC
                    let opacity = 1.0;
                    let resonanceAmp = 0;

                    if (activeCategoryFilter) {
                        if (star.type === 'habit' && star.facultyId === activeCategoryFilter) {
                            opacity = 1.0; // Highlight active
                            // SYMPATHETIC RESONANCE: Strong
                            resonanceAmp = 0.2 * Math.sin(timestamp * 0.002);
                        } else {
                            opacity = 0.05; // Dim others
                        }
                    } else if (star.type === 'habit') {
                        // DEFAULT STATE: Now matches Active State intensity for ALL nodes
                        opacity = 1.0;
                        // High resonance so they glow just like the selected state
                        resonanceAmp = 0.15 * Math.sin(timestamp * 0.0015 + star.facultyId);
                    }

                    if (opacity < 0.01) return;

                    // ORGANIC GRAVITY (Drifting)
                    const driftX = Math.cos(timestamp * star.driftSpeed + star.driftPhase) * star.driftAmp;
                    const driftY = Math.sin(timestamp * star.driftSpeed + star.driftPhase) * star.driftAmp;

                    // Y-Axis Rotation + Breath + Drift
                    const xRot = (star.baseX + driftX) * Math.cos(rotation) - star.z * Math.sin(rotation);
                    const zRot = star.z * Math.cos(rotation) + (star.baseX + driftX) * Math.sin(rotation);

                    // Apply global breath + resonance
                    const localScale = globalBreath + resonanceAmp;

                    const x = xRot * localScale;
                    const y = (star.baseY + driftY) * localScale;
                    const z = zRot * localScale * depthInfluence;

                    const scaleFactor = 250 / (250 + z);

                    // DEPTH OF FIELD
                    // Calculate Depth Factor: 1.0 = Focus Plane, < 1.0 = Far, > 1.0 = Near
                    const depthBlur = Math.abs(1.0 - scaleFactor) * 2;

                    // Fade distant stars logic
                    let depthOpacity = 1.0;

                    // HABITS: Ensure visibility in Level 1 (Macro)
                    // Even if deep in Z (small scaleFactor), keep a minimum opacity unless filtered
                    if (star.type === 'habit') {
                        // MAX VISIBILITY: 1.0 opacity at all times in Level 1
                        depthOpacity = 1.0;
                    }
                    // FILLER: Dust fades quickly to keep focus on habits
                    else if (star.type === 'filler') {
                        // ACTIVE STATE: Vanish dust to focus purely on the signal (Level 2+)
                        if (activeCategoryFilter) {
                            depthOpacity = 0;
                        }
                        // DEFAULT STATE: Maintain atmospheric depth
                        else {
                            if (scaleFactor < 0.7) depthOpacity = scaleFactor * 0.5;
                        }
                    }

                    const finalGlobalAlpha = opacity * depthOpacity;
                    if (finalGlobalAlpha < 0.01) return;
                    ctx.globalAlpha = finalGlobalAlpha;

                    const drawX = x * scaleFactor;
                    const drawY = y * scaleFactor;
                    let drawSize = star.size * scaleFactor;

                    // VISIBILITY FIX: Enforce minimum screen size for Habits in Macro View
                    if (star.type === 'habit') {
                        const minScreenRadius = 6.0;
                        const minWorldRadius = minScreenRadius / currentScale;
                        drawSize = Math.max(drawSize, minWorldRadius);
                        // (Moved Force Glow logic down to prevent overwrite)
                    }

                    // Resonant pulse affects size too
                    if (resonanceAmp > 0) {
                        drawSize *= (1 + resonanceAmp * 0.5);
                    }

                    if (drawSize > 0) {
                        // Phase 36: Star Evolution Visuals
                        let finalOpacity = opacity * depthOpacity; // Re-apply depth opacity here just in case
                        let baseGlow = 0;

                        if (star.type === 'habit') {
                            const stage = star.stage || 1;
                            if (stage === 1) {
                                // Stage 1: Newborn (Unstable Flicker)
                                const flicker = Math.sin(timestamp * 0.008 + star.phase);
                                finalOpacity *= (0.6 + 0.2 * flicker);
                            } else if (stage === 2) {
                                // Stage 2: Protostar (Steady, Medium)
                                finalOpacity *= 0.9;
                            } else if (stage === 3) {
                                // Stage 3: Star (Bright, Radiant)
                                baseGlow = 10;
                            } else if (stage === 4) {
                                // Stage 4: Supernova (Intense, Solid)
                                baseGlow = 20;
                            }
                        } else if (star.type === 'filler') {
                            // Atmospheric twinkle
                            finalOpacity *= (0.8 + 0.2 * Math.sin(timestamp * 0.002 + star.phase));

                            // STORM: Sheet Lightning (Flash)
                            const storm = stormRef.current;
                            if (storm.active && storm.facultyId === star.facultyId) {
                                // Flash with jitter
                                const flash = Math.random() > 0.7 ? 1.5 : 0.2; // Strobe
                                finalOpacity *= (1 + flash * storm.intensity);

                                // Limit opacity cap
                                finalOpacity = Math.min(1.0, finalOpacity);

                                if (flash > 1.0) {
                                    drawSize *= 1.2;
                                    baseGlow = 5; // Slight glow for dust
                                }
                            }
                        }

                        if (finalOpacity < 0.01) return;
                        ctx.globalAlpha = finalOpacity;

                        // Combined Glow Logic (Stage + Pulse + Resonance)
                        const pulseIntensity = star.pulse ? (15 * star.pulse) : 0;
                        const resonanceGlow = resonanceAmp > 0 ? (resonanceAmp * 20) : 0; // Glow gets brighter with resonance
                        const totalGlow = baseGlow + pulseIntensity + Math.max(0, resonanceGlow);

                        if (totalGlow > 0) {
                            if (scale > 2.5) {
                                // FAKE GLOW
                                ctx.save();
                                ctx.globalAlpha = 0.2 * finalOpacity;
                                ctx.fillStyle = star.color;
                                ctx.beginPath();
                                ctx.arc(drawX, drawY, drawSize + (totalGlow * scale * 0.3), 0, Math.PI * 2);
                                ctx.fill();
                                ctx.restore();
                            } else {
                                // REAL SHADOW
                                ctx.shadowBlur = Math.min(30, totalGlow * scale);
                                ctx.shadowColor = star.color;
                            }
                        }

                        // FINAL LEVEL 1 OVERRIDE: Force Glow in Macro View
                        if (currentScale < 1.0 && star.type === 'habit') {
                            ctx.shadowBlur = 15;
                            ctx.shadowColor = star.color;
                        }

                        ctx.fillStyle = star.color;
                        ctx.beginPath();
                        ctx.arc(drawX, drawY, drawSize, 0, Math.PI * 2);
                        ctx.fill();

                        // Supernova Core
                        if (star.type === 'habit' && star.stage === 4) {
                            ctx.fillStyle = '#ffffff';
                            ctx.beginPath();
                            ctx.arc(drawX, drawY, drawSize * 0.4, 0, Math.PI * 2);
                            ctx.fill();
                        }

                        ctx.shadowBlur = 0; // Reset

                        // Habit Titles: Show earlier (Meso) and unrestricted by depth
                        // ACTIVE MODE DISTINCTION: Only show labels for selected category if active
                        const isVisibleLabel = !activeCategoryFilter || star.facultyId === activeCategoryFilter;

                        if (scale > 1.2 && star.type === 'habit' && isVisibleLabel) {
                            // Minimal alpha fade for very deep items, but mostly visible
                            const textAlpha = Math.max(0.6, 1.0 - (depthBlur * 0.5));

                            ctx.globalAlpha = opacity * textAlpha;
                            ctx.fillStyle = '#ffffff';
                            // FIXED SCREEN SIZE FONT
                            const fontSize = 14 / currentScale;
                            ctx.font = `400 ${fontSize}px "Outfit"`;
                            ctx.textAlign = 'left';
                            // Text Shadow for readability
                            ctx.shadowColor = 'rgba(0,0,0,0.8)';
                            ctx.shadowBlur = 4;
                            ctx.fillText(star.habitData.name, drawX + drawSize + (4 / currentScale), drawY + (fontSize * 0.3));
                            ctx.shadowBlur = 0; // Reset
                        }
                    }
                });


                // --- LAYER 4: LIGHTNING BOLTS (Neural Arcs) ---
                if (stormRef.current.active) {
                    const storm = stormRef.current;
                    ctx.lineWidth = 2.0;
                    if (storm.bolts && Array.isArray(storm.bolts)) {
                        storm.bolts.forEach(bolt => {
                            if (!bolt) return;
                            if (bolt.life > 0) {
                                bolt.life -= 0.05; // Fast decay

                                const alpha = Math.min(1, bolt.life * 2);
                                ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
                                ctx.shadowBlur = 15;
                                ctx.shadowColor = 'white'; // White hot electricity

                                ctx.beginPath();
                                const project = (p) => { // Quick local project calc
                                    const xRot = p.x * Math.cos(rotation) - p.z * Math.sin(rotation);
                                    const zRot = p.z * Math.cos(rotation) + p.x * Math.sin(rotation);
                                    const k = 250 / (250 + zRot);
                                    return { x: xRot * k * scale, y: p.y * k * scale };
                                };

                                const s1 = project(bolt.p1);
                                const s2 = project(bolt.p2);

                                // Jagged Line (Midpoint displacement)
                                const midX = (s1.x + s2.x) / 2 + (Math.random() - 0.5) * 30;
                                const midY = (s1.y + s2.y) / 2 + (Math.random() - 0.5) * 30;

                                ctx.moveTo(s1.x, s1.y);
                                ctx.lineTo(midX, midY);
                                ctx.lineTo(s2.x, s2.y);
                                ctx.stroke();
                            }
                        });
                        ctx.shadowBlur = 0;
                    }
                }

                ctx.globalCompositeOperation = 'source-over';

            } catch (err) {
                console.error("Critical Render Error:", err);
            }

            frameId = requestAnimationFrame(render);
        };

        frameId = requestAnimationFrame(render);
        return () => cancelAnimationFrame(frameId);
    }, [lodStage, categoryFilter]);

    // --- Interaction ---
    const screenToWorld = (sx, sy) => {
        const view = viewRef.current;
        return {
            x: (sx - view.x) / view.scale,
            y: (sy - view.y) / view.scale
        };
    };

    const worldToScreen = (wx, wy) => {
        const view = viewRef.current;
        return {
            x: wx * view.scale + view.x,
            y: wy * view.scale + view.y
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
        if (touchRef.current.isPinching && e.touches.length === 2) {
            const newDist = getTouchDist(e.touches);
            const distDelta = newDist - touchRef.current.lastDist;
            const amplifiedDelta = distDelta * 2.5;
            const effectiveNewDist = touchRef.current.lastDist + amplifiedDelta;
            const scaleFactor = effectiveNewDist / touchRef.current.lastDist;
            const newScale = targetViewRef.current.scale * scaleFactor;
            targetViewRef.current.scale = Math.max(0.05, Math.min(8.0, newScale));
            touchRef.current.lastDist = newDist;
        } else if (isDraggingRef.current && e.touches.length === 1) {
            const dx = e.touches[0].clientX - lastMouseRef.current.x;
            const dy = e.touches[0].clientY - lastMouseRef.current.y;
            targetViewRef.current.x += dx;
            targetViewRef.current.y += dy;
            viewRef.current.x += dx;
            viewRef.current.y += dy;
            lastMouseRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            targetViewRef.current.x = viewRef.current.x; // Sync target to follow drag immediately
            targetViewRef.current.y = viewRef.current.y;
        }
    };

    const handleTouchEnd = (e) => {
        if (touchRef.current.isPinching && e.touches.length < 2) touchRef.current.isPinching = false;
        if (e.touches.length === 0) isDraggingRef.current = false;
    };

    const handlePointerUp = (e) => {
        isDraggingRef.current = false;
        const dx = e.clientX - lastMouseRef.current.x;
        const dy = e.clientY - lastMouseRef.current.y;
        if (Math.abs(dx) < 5 && Math.abs(dy) < 5) handleClick(e.clientX, e.clientY);
    };

    const handleClick = (cx, cy) => {
        const { x, y } = screenToWorld(cx, cy);
        const scale = viewRef.current.scale;

        // --- SPAWN SHOCKWAVE ---
        // Visual touch feedback regardless of hitting a star
        // Need to push world coords, but render loop draws in world coords so this works.
        // Wait, render loop applies transform. So we need world coords.
        shockwavesRef.current.push({
            x: x,
            y: y,
            maxSize: 150 / scale, // Scale with zoom inverse to keep constant screen size? No, constant world size feels better? 
            // Actually constant screen size feels more UI-like.
            // Let's try constant World Size for physical feel.
            duration: 600,
            progress: 0,
            color: 'rgba(255, 255, 255, 0.5)'
        });


        // Check if Habit Star Clicked
        const hitRadius = 10 / scale; // Screen space hit area

        const clickedStar = starsRef.current.find(s => {
            if (s.type !== 'habit') return false;

            // Calculate distance in world space (ignoring Z for simplicity of click)
            const dx = x - s.x;
            const dy = y - s.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Base Hit Radius
            let hitRadius = s.size + 6;

            // Phase 37: Interactive Text Names (Micro View)
            if (scale > 2.2) {
                if (dx > 0 && dx < 80 && Math.abs(dy) < 8) {
                    return true;
                }
            }

            return dist < hitRadius;
        });

        if (clickedStar) {
            // Colored Shockwave for habit
            shockwavesRef.current.push({
                x: clickedStar.x,
                y: clickedStar.y,
                maxSize: 300,
                duration: 800,
                progress: 0,
                color: clickedStar.color
            });

            if (clickedStar.habitData.completedToday) {
                onOpenDetail(clickedStar.habitData.id);
            } else {
                onComplete(clickedStar.habitData.id);
            }
        }
    };

    const handleWheel = (e) => {
        e.preventDefault();
        const zoomSensitivity = 0.0035;
        const delta = -e.deltaY * zoomSensitivity;
        const currentTargetScale = targetViewRef.current.scale;
        const newScale = Math.max(0.05, Math.min(8.0, currentTargetScale * (1 + delta)));
        targetViewRef.current = { ...targetViewRef.current, scale: newScale };
    };

    const handlePointerMove = (e) => {
        // Hover logic if needed
        if (isDraggingRef.current) {
            const dx = e.clientX - lastMouseRef.current.x;
            const dy = e.clientY - lastMouseRef.current.y;
            viewRef.current.x -= dx;
            viewRef.current.y -= dy;
            targetViewRef.current.x -= dx;
            targetViewRef.current.y -= dy;
            lastMouseRef.current = { x: e.clientX, y: e.clientY };
        }
    };

    return (
        <>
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
                    touchAction: 'none'
                }}
            />
            {/* DOCKED CATEGORY UI (MOVED TO DASHBOARD) */}
        </>
    );
};

export default NetworkCanvas;
