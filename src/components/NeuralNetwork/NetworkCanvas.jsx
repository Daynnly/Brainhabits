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
    const stormRef = useRef({ active: false, bolts: [] }); // Weather System




    // State
    const [lodStage, setLodStage] = useState('MACRO'); // MACRO | MESO | MICRO

    // --- 1. Initialize Simulation Data ---
    // --- Helpers (Stable) ---
    // Seeded Random Helper
    const seededRandom = (seed) => {
        let t = seed += 0x6D2B79F5;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const getHabitSeed = (str) => {
        let hash = 0, i, chr;
        if (str.length === 0) return hash;
        for (i = 0; i < str.length; i++) {
            chr = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + chr;
            hash |= 0;
        }
        return Math.abs(hash);
    };

    // Helper: Define Brain Shape (Side Profile)
    const isPointInBrain = (mx, my) => {
        const scaleFactor = 2.0;
        const x = mx / scaleFactor;
        const y = my / scaleFactor;
        const xx = x;
        const yy = y + 20;

        const inMain = ((xx - 20) ** 2) / (320 ** 2) + ((yy + 30) ** 2) / (260 ** 2) < 1;
        const inFrontalLower = ((xx + 150) ** 2 + (yy - 80) ** 2) < 110 ** 2;
        const inCerebellum = ((xx - 180) ** 2 + (yy - 160) ** 2) < 90 ** 2;
        const inStem = (Math.abs(xx - 60) < 35 && yy > 150 && yy < 320);
        const cutTemporal = ((xx - 50) ** 2 + (yy - 200) ** 2) < 80 ** 2;

        return (inMain || inFrontalLower || inCerebellum || inStem) && !cutTemporal;
    };

    // --- 0. Generate Static Brain Structure (Once on Mount) ---
    useEffect(() => {
        // Deterministic Brain Wireframe
        // Use a fixed seed for the brain structure itself
        let brainSeed = 12345;

        const points = [];
        const edges = [];
        const bounds = { minX: -1000, maxX: 1000, minY: -800, maxY: 800 };
        const numPoints = 1600; // Denser nodes

        let attempts = 0;
        while (points.length < numPoints && attempts < 40000) {
            attempts++;
            // seeded random for consistent brain shape
            const r1 = seededRandom(brainSeed++);
            const r2 = seededRandom(brainSeed++);
            const r3 = seededRandom(brainSeed++);

            const x = (r1 * (bounds.maxX - bounds.minX) + bounds.minX);
            const y = (r2 * (bounds.maxY - bounds.minY) + bounds.minY);

            if (isPointInBrain(x, y)) {
                // Slight randomization in depth
                const depthScale = 2.0;
                points.push({ x, y, z: (r3 - 0.5) * 200 * depthScale });
            }
        }

        // Connect nodes
        points.forEach((p1, idx) => {
            let neighbors = [];
            // Optimization: Only check a subset or nearby? 
            // For 1600 points, N^2 is 2.5M checks. JS can handle it on mount, but let's be safe.
            // Just doing brute force for static gen is fine.
            for (let i = 0; i < points.length; i++) {
                if (idx === i) continue;
                const p2 = points[i];
                if (Math.abs(p1.x - p2.x) > 180 || Math.abs(p1.y - p2.y) > 180) continue;
                const dist = Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);

                if (dist < 130) {
                    neighbors.push({ idx: i, dist });
                }
            }
            neighbors.sort((a, b) => a.dist - b.dist);

            neighbors.slice(0, 4).forEach(n => {
                if (n.idx > idx) {
                    edges.push({ p1, p2: points[n.idx] });
                }
            });
        });

        cortexNodesRef.current = points;
        cortexEdgesRef.current = edges;
    }, []); // Empty dependency = Run Once

    // --- 1. Generate Simulation Data (Stars & Dust) ---
    useEffect(() => {
        const stars = [];
        const genBounds = 1600;

        // 1. Generate "Habit Stars" (Fixed Positioning via Seed)
        const today = new Date();
        habits.forEach((habit, index) => {
            // Force Dynamic Mapping: Ignore stored 'faculty' property to ensure new distribution logic applies
            // const facultyId = habit.faculty || mapHabitToFaculty(habit); 
            const facultyId = mapHabitToFaculty(habit);
            const faculty = FACULTIES.find(f => f.id === facultyId) || FACULTIES[0];

            let seed = getHabitSeed(habit.id || `habit-${index}`);

            let attempts = 0;
            let x, y, z;
            const spread = 220; // Cluster Radius (Increased from 180 for less clumping)

            while (attempts < 100) {
                const r1 = seededRandom(seed++);
                const r2 = seededRandom(seed++);
                const r3 = seededRandom(seed++);

                // Enforce Minimum Radius to avoid overlapping Faculty Label
                // Increased to 110 to ensure text doesn't cross center if star is on the left
                const minRadius = 110;

                // Interpolate r from minRadius to spread
                // Use linear interpolation for more even spread beyond the exclusion zone
                const r = minRadius + (spread - minRadius) * Math.sqrt(r1);

                const theta = r2 * 2 * Math.PI;

                const offsetX = r * Math.cos(theta);
                const offsetY = r * Math.sin(theta) * 0.8;

                x = faculty.x + offsetX;
                y = faculty.y + offsetY;

                // COLLISION CHECK: Check against existing stars to prevent overlap
                let collision = false;
                const minSeparation = 50; // Minimum distance between habits
                for (const existingStar of stars) {
                    if (existingStar.type === 'habit') {
                        const dx = x - existingStar.x;
                        const dy = y - existingStar.y;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        if (dist < minSeparation) {
                            collision = true;
                            break;
                        }
                    }
                }

                if (!collision && isPointInBrain(x, y)) {
                    z = (r3 - 0.5) * spread * 1.5;
                    break;
                }
                attempts++;
            }
            // Fallback: If placement failed, force it to stick but keep distance from center
            // DO NOT place at 0,0 relative to faculty!
            if (attempts >= 100) {
                // Force place at a safe distance even if "outside" logic brain
                const fallbackAngle = seededRandom(seed++) * Math.PI * 2;
                const fallbackDist = 120 + seededRandom(seed++) * 60; // 120-180px away (Safe Zone)
                x = faculty.x + Math.cos(fallbackAngle) * fallbackDist;
                y = faculty.y + Math.sin(fallbackAngle) * fallbackDist;
                z = 0;
            }
            const created = new Date(habit.createdAt);
            const ageDays = (today - created) / (1000 * 60 * 60 * 24);
            let stage = 1;
            if (ageDays >= 60) stage = 4;
            else if (ageDays >= 30) stage = 3;
            else if (ageDays >= 7) stage = 2;

            let baseSize = 1.0;
            if (stage === 1) baseSize = 0.8;
            if (stage === 2) baseSize = 1.2;
            if (stage === 3) baseSize = 1.6;
            if (stage === 4) baseSize = 2.0;

            stars.push({
                x, y,
                baseX: x, baseY: y,
                z,
                size: baseSize + seededRandom(seed++) * 0.4,
                color: faculty.color,
                phase: seededRandom(seed++) * Math.PI * 2,
                type: 'habit',
                habitData: habit,
                facultyId: facultyId,
                stage: stage,
                pulse: 0.0,
                pulseDecay: 0.0,
                // Organic Drift Parameters
                driftSpeed: 0.00005 + seededRandom(seed++) * 0.0001,
                driftPhase: seededRandom(seed++) * Math.PI * 2,
                driftAmp: 1.0 + seededRandom(seed++) * 1.5
            });
        });

        // 2. Generate "Glia Cells" (Immersive Fillers)
        // Larger, cellular structures that only appear deep in zoom
        let gliaSeed = 77777;
        let gliaAttempts = 0;

        while (stars.length < (habits.length + 300) && gliaAttempts < 5000) {
            gliaAttempts++;
            const r1 = seededRandom(gliaSeed++);
            const r2 = seededRandom(gliaSeed++);
            const r3 = seededRandom(gliaSeed++);

            // Glia fill the space loosely (No strict brain shape to ensure visibility)
            const x = (r1 - 0.5) * 2 * genBounds;
            const y = (r2 - 0.5) * 2 * genBounds * 1.0;
            // FIX: Constrain Z to +/- 400 to ensure they stay in front of the camera (focal ~250)
            const z = (r3 - 0.5) * 800;

            // REMOVED isPointInBrain check for Glia to guarantee spawn
            // Just ensure they aren't TOO far
            if (Math.abs(x) < 1400 && Math.abs(y) < 1200) {
                stars.push({
                    x, y, z,
                    baseX: x, baseY: y,
                    size: 6.0 + seededRandom(gliaSeed++) * 8.0, // Larger: 6-14px
                    color: '#4a5568', // Neutral Grey-Blue
                    phase: seededRandom(gliaSeed++) * Math.PI * 2,
                    type: 'glia',
                    visualZ: z // For depth sorting
                });
            }
        }

        // 3. Generate "Atmospheric Dust" (Filler Stars)
        // Logic: Use seeded random to prevent jitter on re-render
        let dustSeed = 99999; // Fixed seed for dust
        const habitCounts = {};
        FACULTIES.forEach(f => habitCounts[f.id] = 0);
        habits.forEach(h => {
            const fid = h.faculty || mapHabitToFaculty(h);
            if (habitCounts[fid] !== undefined) habitCounts[fid]++;
        });

        let attempts = 0;
        while (stars.length < 4000 && attempts < 40000) {
            attempts++;
            const r1 = seededRandom(dustSeed++);
            const r2 = seededRandom(dustSeed++);
            const r3 = seededRandom(dustSeed++);

            const x = (r1 - 0.5) * 2 * genBounds;
            const y = (r2 - 0.5) * 2 * genBounds * 0.9;
            const z = (r3 - 0.5) * 2 * genBounds * 1.5;

            if (isPointInBrain(x, y)) {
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

                if (closestFaculty) {
                    const count = habitCounts[closestFaculty.id] || 0;
                    if (count === 0) continue;

                    const densityScale = Math.min(0.6, 0.1 + (count * 0.05));

                    // Seeded randoms for props
                    const rAlpha = seededRandom(dustSeed++);
                    const rSize = seededRandom(dustSeed++);
                    const rPhase = seededRandom(dustSeed++);
                    const rDriftS = seededRandom(dustSeed++);
                    const rDriftP = seededRandom(dustSeed++);
                    const rDriftA = seededRandom(dustSeed++);

                    const baseAlpha = 0.02 + rAlpha * 0.08;
                    const finalAlpha = baseAlpha * densityScale;
                    const dustColor = `rgba(255, 255, 255, ${finalAlpha})`;
                    const dustSize = 0.05 + rSize * 0.4;

                    stars.push({
                        x, y,
                        baseX: x, baseY: y,
                        z,
                        size: dustSize,
                        color: dustColor,
                        phase: rPhase * Math.PI * 2,
                        type: 'filler',
                        driftSpeed: 0.00002 + rDriftS * 0.00005,
                        driftPhase: rDriftP * Math.PI * 2,
                        driftAmp: 1 + rDriftA * 2,
                        facultyId: closestFaculty.id
                    });
                }
            }
        }

        console.log(`[NetworkCanvas] Generated Stars: Total=${stars.length}`);
        console.log(`[NetworkCanvas] Glia Count: ${stars.filter(s => s.type === 'glia').length}`);
        console.log(`[NetworkCanvas] Filler Count: ${stars.filter(s => s.type === 'filler').length}`);

        starsRef.current = stars;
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

            // 0. ALWAYS DRAW BACKGROUND FIRST (Safety)
            // RESET RENDER STATE to ensure clean clear (Fixes Ghosting)
            ctx.globalAlpha = 1.0;
            ctx.globalCompositeOperation = 'source-over';

            ctx.setTransform(1, 0, 0, 1, 0, 0);
            // 0. CLEAN BLACK BACKGROUND (User Request)
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // TRY:
            /* 
            ctx.fillStyle = '#00ff00';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = 'black';
            ctx.font = '30px monospace';
            ctx.fillText("RENDER ALIVE", 50, 50);
            ctx.fillText(`Stars: ${starsRef.current?.length}`, 50, 100);
            
            frameId = requestAnimationFrame(render);
            return; // SHORT CIRCUIT
            */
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

                // Prop Mapping & Check - MOVED UP
                const activeCategoryFilter = categoryFilter ? categoryFilter.toLowerCase() : null;

                // --- STORM LOGIC (Weather System) ---
                try {
                    if (!activeCategoryFilter && scale < 1.5) {
                        const storm = stormRef.current;

                        // 1. Trigger
                        if (!storm.active && Math.random() < 0.02) {
                            if (!FACULTIES || FACULTIES.length === 0) {
                                // console.warn("Faculties missing, skipping storm"); 
                            } else {
                                const randomFaculty = FACULTIES[Math.floor(Math.random() * FACULTIES.length)];
                                // ... proceed ...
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



                // Clear (Disabled - handled at start)
                // ctx.setTransform(1, 0, 0, 1, 0, 0);
                // ctx.globalAlpha = 1.0;
                // ctx.globalCompositeOperation = 'source-over';



                // ATMOSPHERE: Deep Abyss Gradient (Moved to Start)
                // ...

                const { x: camX, y: camY, scale: currentScale } = viewRef.current;
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                ctx.translate(canvas.width / (2 * dpr), canvas.height / (2 * dpr));
                ctx.scale(currentScale, currentScale);
                ctx.translate(-camX, -camY);

                const rotation = 0;

                // "Sympathetic Resonance" Base Breath (User Req: "Alive")
                // Phase 38: Living Brain Animation - TUNED (2026-01-13)
                // Goal: Real "Breathing" (Expansion/Contraction), not "Shimmering"

                // 1. Respiratory Cycle (Slow, deep) - ~5 seconds per breath
                // using sin^2 or similar to make it pause at inhale/exhale can feel more natural, 
                // but simple sine is fine if slow enough.
                const breathCycle = (Math.sin(timestamp * 0.0012) + 1) / 2; // 0 to 1
                // Expansion: 1.0 to 1.03 (3% expansion)
                const breathScale = 1.0 + (breathCycle * 0.035);

                // 2. Pulse (Heartbeat) - Subtle, faster
                const heartbeat = Math.sin(timestamp * 0.005) * 0.002;

                const globalBreath = breathScale + heartbeat;

                // Helper: Draw Wireframe Segment
                const drawWireframe = (isBackLayer) => {
                    // Condition: Back Layer draws Positive Z (Far), Front draws Negative Z (Near)
                    if (scale >= 0.6) return; // Only visible in Macro

                    const wireframeOpacity = Math.min(1, (0.6 - scale) * 2.5);
                    if (wireframeOpacity <= 0.05 || activeCategoryFilter) return;

                    ctx.globalAlpha = wireframeOpacity * (isBackLayer ? 0.4 : 1.0); // Boosted Brightness
                    ctx.lineWidth = isBackLayer ? 1.0 : 2.0; // Thicker lines
                    // Bright Cyan for Front, distinct Blue for Back
                    ctx.strokeStyle = isBackLayer ? 'rgba(0, 150, 255, 0.4)' : 'rgba(0, 255, 255, 0.9)';

                    // Wave Parameters: REMOVED High freq ripples ("Is like Heat Haze")
                    // Replaced with: Very subtle large-scale morph (optional) or just pure breath

                    const transformPoint = (p) => {
                        // Pure Transform: Just Breath scale
                        // We apply the scale from the center of the brain (approx 0,0)

                        // Optional: Very subtle "Heaving" (Chest rise/fall metaphor) - Vertical shift
                        // Moves up slightly on inhale
                        const heave = breathCycle * -2.0; // Moves up 2px on breathe in

                        let px = p.x * globalBreath;
                        let py = (p.y * globalBreath) + heave;

                        return { x: px, y: py };
                    };

                    // Edges
                    ctx.beginPath();
                    cortexEdgesRef.current.forEach(edge => {
                        // Check Depth
                        // Simple: Check midpoint Z
                        const midZ = (edge.p1.z + edge.p2.z) / 2;
                        // Back Layer: Draw if Z > 0
                        // Front Layer: Draw if Z <= 0
                        const isBack = midZ > 0;

                        if (isBack === isBackLayer) {
                            const p1 = transformPoint(edge.p1);
                            const p2 = transformPoint(edge.p2);
                            ctx.moveTo(p1.x, p1.y);
                            ctx.lineTo(p2.x, p2.y);
                        }
                    });
                    ctx.stroke();

                    // Nodes - Bright and Sharp
                    ctx.fillStyle = isBackLayer ? 'rgba(0, 200, 255, 0.4)' : 'rgba(0, 255, 255, 1.0)';
                    ctx.beginPath();
                    cortexNodesRef.current.forEach(p => {
                        const isBack = p.z > 0;
                        if (isBack === isBackLayer) {
                            const pt = transformPoint(p);
                            // Skip move to for dots, just arc
                            ctx.moveTo(pt.x + (isBackLayer ? 1.5 : 2.5), pt.y);
                            ctx.arc(pt.x, pt.y, isBackLayer ? 1.5 : 2.5, 0, Math.PI * 2);
                        }
                    });
                    ctx.fill();
                };

                // --- LAYER 0.5: BACK WIREFRAME (Behind Stars) ---
                drawWireframe(true);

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


                // --- LAYER 0.75: FRONT WIREFRAME (Moved Behind Habits for Visibility) ---
                // User requested "Bright/Clear" wireframe AND "Visible Habits".
                // Drawing Front Wireframe here ensures it never occludes the data.
                drawWireframe(false);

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
                            opacity = 0.0; // Hide others completely (Fixes "Wrong Color" confusion)
                        }
                    } else if (star.type === 'habit') {
                        // DEFAULT STATE: Now matches Active State intensity for ALL nodes
                        opacity = 1.0;
                        // High resonance so they glow just like the selected state
                        // FIXED: star.facultyId is string -> NaN. Use star.x or a numeric seed for variation.
                        resonanceAmp = 0.15 * Math.sin(timestamp * 0.0015 + (star.x * 0.1));
                    }

                    if (opacity < 0.01) return;

                    // ORGANIC GRAVITY (Floating/Hovering)
                    // User Request: "Too subtle" -> Boosted movement to be visible but anchored
                    const driftX = Math.cos(timestamp * star.driftSpeed * 3.0 + star.driftPhase) * (star.driftAmp * 2.0);
                    const driftY = Math.sin(timestamp * star.driftSpeed * 3.0 + star.driftPhase) * (star.driftAmp * 2.0);

                    // Y-Axis Rotation + Breath + Drift
                    const xRot = (star.baseX + driftX) * Math.cos(rotation) - star.z * Math.sin(rotation);
                    const zRot = star.z * Math.cos(rotation) + (star.baseX + driftX) * Math.sin(rotation);

                    // Apply global breath only (Resonance affects SIZE, not POSITION)
                    // User Req: "Don't move" -> Fix position.
                    const localScale = globalBreath; // Removed + resonanceAmp

                    const x = xRot * localScale;
                    const y = (star.baseY + driftY) * localScale;
                    const z = zRot * localScale * depthInfluence;

                    const scaleFactor = 250 / (250 + z);

                    // CAMERA CLIPPING FIX:
                    // If z < -250, scaleFactor becomes negative (behind camera).
                    // Negative scale -> Negative DrawSize -> ctx.arc Error -> Render Crash.
                    // Must skip rendering if behind camera.
                    if (scaleFactor <= 0) return;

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
                        // LEVEL 1 (Macro): Faintly visible now (User wanted "Universe" feel)
                        if (lodStage === 1 || lodStage === 'MACRO') {
                            depthOpacity = 0.15;
                        }
                        // LEVEL 2+ (Zoom): Show dust for atmosphere
                        else {
                            if (activeCategoryFilter) {
                                depthOpacity = 0; // Hide dust in filter mode to focus on data
                            } else {
                                // Default Cloud Logic
                                if (scaleFactor < 0.7) depthOpacity = scaleFactor * 0.5;
                                if (currentScale > 1.2 && scaleFactor > 0.8) depthOpacity = Math.max(depthOpacity, 0.6);
                            }
                        }
                    }
                    // GLIA: Immersive "Cell" Fillers (Zoom 2+)
                    else if (star.type === 'glia') {
                        // Logic: Always visible but faint in Macro, Clear in Zoom
                        if (currentScale < 0.8) {
                            depthOpacity = 0.5; // VERY VISIBLE (0.5)
                        } else {
                            // Fade in: 0.8 -> 1.6
                            const fade = Math.min(1, Math.max(0, (currentScale - 0.8) / 0.8));
                            depthOpacity = 0.5 + fade * 0.5; // Max 1.0 opacity
                        }
                    }

                    const finalGlobalAlpha = opacity * depthOpacity;
                    if (finalGlobalAlpha < 0.001) return;
                    ctx.globalAlpha = finalGlobalAlpha;

                    const drawX = x * scaleFactor;
                    const drawY = y * scaleFactor;
                    let drawSize = star.size * scaleFactor;

                    // GLIA SCALING: They should look big in background
                    if (star.type === 'glia') {
                        drawSize *= 2.5;
                    }

                    // DYNAMIC SIZE SCALING (User Request):
                    // Macro View (Default): 1/5 size (0.2x)
                    // Zoom In: Transitions to 1:1 (1.0x)
                    if (star.type === 'habit') {
                        // Calculate zoom progress (0.0 at scale 0.8, 1.0 at scale 2.0)
                        const zoomProgress = Math.min(1, Math.max(0, (currentScale - 0.8) / (1.2)));

                        // Lerp: 0.4 -> 1.0 (User requested increase to 40%)
                        const sizeMultiplier = 0.4 + (zoomProgress * 0.6);
                        drawSize *= sizeMultiplier;
                    }

                    // CLICK SYNC: Store final visual coordinates for interaction
                    star._visual = { x: drawX, y: drawY, size: drawSize };

                    // VISIBILITY FIX: Enforce minimum screen size (Optional, scaled down for Macro)
                    if (star.type === 'habit') {
                        // Allow them to be smaller in macro view, but ensure pixel visibility
                        const minPixels = 2.0;
                        if (drawSize < minPixels && opacity > 0.1) drawSize = minPixels;
                    }

                    // Resonant pulse affects size too
                    if (resonanceAmp > 0) {
                        drawSize *= (1 + resonanceAmp * 0.5);
                    }

                    if (drawSize > 0) {
                        // Phase 36: Star Evolution Visuals
                        let finalOpacity = opacity * depthOpacity; // Re-apply depth opacity here just in case
                        let baseGlow = 0;

                        // Render Glia: Hollow cellular ring or soft blob
                        // Render Glia: Hollow cellular ring or soft blob
                        if (star.type === 'glia') {
                            ctx.fillStyle = '#94a3b8'; // Slate 400
                            ctx.globalAlpha = finalOpacity * 0.8; // Robust Opacity (0.8) for visibility

                            // Nucleus (Soft)
                            ctx.beginPath();
                            ctx.arc(drawX, drawY, drawSize * 0.4, 0, Math.PI * 2);
                            ctx.fill();

                            // Membrane (Stroke)
                            ctx.strokeStyle = '#cbd5e1'; // Slate 300 (Lighter)
                            ctx.globalAlpha = finalOpacity * 1.0; // Max opacity rim
                            ctx.lineWidth = 1.5;
                            ctx.beginPath();
                            ctx.arc(drawX, drawY, drawSize, 0, Math.PI * 2);
                            ctx.stroke();
                            return; // Done
                        }

                        if (star.type === 'habit') {
                            const stage = star.stage || 1;
                            if (stage === 1) {
                                // Stage 1: Newborn (Faint, Ghostly)
                                const flicker = Math.sin(timestamp * 0.008 + star.phase);
                                finalOpacity *= (0.3 + 0.1 * flicker); // [0.2 - 0.4] Very Faint
                            } else if (stage === 2) {
                                // Stage 2: Protostar (Clearer)
                                finalOpacity *= 0.6;
                            } else if (stage === 3) {
                                // Stage 3: Star (Bright, Distinct)
                                finalOpacity *= 0.9;
                                baseGlow = 15;
                                // Stage 4: Supernova (Maximum Clarity & Shine)
                                finalOpacity *= 1.0;
                                baseGlow = 30;
                            }

                            // OVERRIDE: If Labels are visible (Zoom > 1.2), Force Clarity
                            // User Request: "Make maximal clear from the stage names are visible"
                            if (currentScale > 1.2) {
                                finalOpacity = Math.max(finalOpacity, 0.9); // Force bright
                                if (stage < 3) baseGlow = Math.max(baseGlow, 10); // Ensure some glow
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

                        // --- THUNDERCLOUD EFFECT (Macro View Trigger) ---
                        // Only applies to Stage 1/Macro View (Zoom < 1.0) and Habits
                        if (currentScale < 1.0 && star.type === 'habit') {
                            // 1. Nebula Cloud (Base)
                            const cloudSize = drawSize * 4.0; // Larger, diffuse area

                            // Lightning Logic: "Gated Burst" System with Faculty De-sync
                            // Goal: Long periods of silence, followed by active "storm" bursts
                            const t = timestamp;

                            // 0. Faculty Offset (De-synchronize regions)
                            // Create a simple hash from facultyId to offset the timing
                            const facultyStr = star.facultyId || 'default';
                            let facultyOffset = 0;
                            for (let i = 0; i < facultyStr.length; i++) facultyOffset += facultyStr.charCodeAt(i);

                            // 1. Weather Gate (Very Slow): Determines if a storm cell is active here
                            // Period: ~20 to 60 seconds (variable per star + faculty bias)
                            // Faculty offset ensures regions don't enter 'storm mode' together
                            const weatherSpeed = 0.0003 + (star.phase % 0.0005);
                            const weatherPhase = star.phase * 100 + facultyOffset * 13.37; // High multiplier to scatter
                            const weatherGate = Math.sin(t * weatherSpeed + weatherPhase);

                            // 2. Burst Trigger (Chaotic/Fast): Determines individual lightning strikes
                            // Only matters if Weather Gate is open
                            const burstSpeed = 0.02 + (star.phase % 0.03) + (facultyOffset % 5) * 0.001;
                            const burstWave = Math.sin(t * burstSpeed + star.phase * 50 + facultyOffset);
                            const noiseFreq = 0.07 + (star.phase % 0.05);
                            const noise = Math.sin(t * noiseFreq + facultyOffset * 2.5);

                            // 3. Evaluation: 
                            // - Weather must be > 0.1 (Slightly higher threshold to separate events)
                            // - Burst + Noise must cross high threshold
                            let isFlashing = false;

                            if (weatherGate > 0.1) { // Storm Cell Active
                                const combined = (burstWave + noise * 0.7) / 1.7;
                                isFlashing = combined > 0.93; // Very high threshold for sharp, distinct flashes
                            }

                            // Intensity: 0.1 (Base Cloud) -> NO bright orb flash
                            let cloudOpacity = 0.15;
                            let cloudColor = star.color;

                            if (isFlashing) {
                                // cloudOpacity remain low or slightly boosted, but NOT white opacity=1.0
                                // We want the bolt to be the star.
                                cloudOpacity = 0.3; // Slight boost to show cloud limits
                                // cloudColor remains star.color
                            } else {
                                // Subtle internal rumble (pre-flash glow)
                                const rumble = Math.sin(timestamp * 0.005 + star.phase) * 0.5 + 0.5;
                                cloudOpacity += rumble * 0.05;
                            }

                            // Rendering: Radial Gradient for Soft "Gas" look
                            const grad = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, cloudSize);
                            grad.addColorStop(0, cloudColor); // Core
                            grad.addColorStop(0.4, `rgba(${parseInt(star.color.slice(1, 3), 16)}, ${parseInt(star.color.slice(3, 5), 16)}, ${parseInt(star.color.slice(5, 7), 16)}, 0.4)`);
                            grad.addColorStop(1, 'transparent'); // Fade out

                            ctx.globalAlpha = cloudOpacity;
                            ctx.fillStyle = grad;
                            ctx.beginPath();
                            ctx.arc(drawX, drawY, cloudSize, 0, Math.PI * 2);
                            ctx.fill();

                            // LIGHTNING BOLT: Zigzag Effect
                            if (isFlashing) {
                                ctx.globalAlpha = 1.0; // MAX VISIBILITY
                                ctx.strokeStyle = '#ffffff';
                                ctx.lineWidth = 2.0; // Thicker bolt
                                ctx.shadowBlur = 15; // Strong glow for the BOLT only
                                ctx.shadowColor = 'white';

                                ctx.beginPath();
                                ctx.moveTo(drawX, drawY);

                                // Generate a jagged path
                                // Use consistent randomness based on the integer part of timestamp to keep bolt static for the frame
                                let lx = drawX;
                                let ly = drawY;
                                const boltSeed = Math.floor(timestamp * 0.1) + star.phase;

                                // Create 3-4 segments
                                for (let i = 0; i < 4; i++) {
                                    const angle = (Math.sin(boltSeed * (i + 1)) * Math.PI * 2);
                                    const len = 10 + Math.abs(Math.cos(boltSeed * i)) * 15;
                                    lx += Math.cos(angle) * len;
                                    ly += Math.sin(angle) * len;
                                    ctx.lineTo(lx, ly);
                                }
                                ctx.stroke();
                                ctx.shadowBlur = 0;
                            }

                            // Keep label visible? Labels are handled below, but we need to ensure alpha reset
                            ctx.globalAlpha = 1.0;
                        } else {
                            // --- STANDARD STAR RENDERING (Micro/Meso View) ---

                            // Combined Glow Logic (Stage + Pulse + Resonance)
                            const pulseIntensity = star.pulse ? (15 * star.pulse) : 0;
                            const resonanceGlow = resonanceAmp > 0 ? (resonanceAmp * 20) : 0; // Glow gets brighter with resonance
                            const totalGlow = baseGlow + pulseIntensity + Math.max(0, resonanceGlow);

                            if (totalGlow > 0) {
                                // REAL SHADOW (Cleaner, no artifact halos)
                                ctx.shadowBlur = Math.min(30, totalGlow * scale);
                                ctx.shadowColor = star.color;
                            }

                            // FINAL LEVEL 1 OVERRIDE: Force Glow in Macro View (Legacy fallback, shouldn't hit due to if-else)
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

                            // DYNAMIC ALIGNMENT: 
                            // If star is to the LEFT of the faculty center, align text RIGHT (grow away from center)
                            // If star is to the RIGHT of the faculty center, align text LEFT (grow away from center)

                            // Find parent faculty
                            const faculty = FACULTIES.find(f => f.id === star.facultyId) || { x: 0 };
                            // Note: 'star.baseX' is the world coordinate static position. 'star.x' is dynamic.
                            // Use star.x for current position relative to faculty center approx.

                            // Need World Coordinate comparison. 
                            const isLeftOfCenter = star.x < faculty.x;

                            // Shadow for readability
                            ctx.shadowColor = 'rgba(0,0,0,0.8)';
                            ctx.shadowBlur = 4;

                            if (isLeftOfCenter) {
                                ctx.textAlign = 'right';
                                ctx.fillText(star.habitData.name, drawX - drawSize - (4 / currentScale), drawY + (fontSize * 0.3));
                            } else {
                                ctx.textAlign = 'left';
                                ctx.fillText(star.habitData.name, drawX + drawSize + (4 / currentScale), drawY + (fontSize * 0.3));
                            }

                            ctx.shadowBlur = 0; // Reset
                        }
                    }
                });


                // --- LAYER 4: LIGHTNING BOLTS (Neural Arcs) ---
                if (stormRef.current.active) {
                    const storm = stormRef.current;
                    ctx.lineWidth = 3.0; // Thicker for visibility
                    if (storm.bolts && Array.isArray(storm.bolts)) {
                        storm.bolts.forEach(bolt => {
                            if (!bolt) return;
                            if (bolt.life > 0) {
                                bolt.life -= 0.015; // Slower decay (~1s)

                                const alpha = Math.min(1, bolt.life * 2);
                                ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
                                ctx.shadowBlur = 15;
                                ctx.shadowColor = 'white'; // White hot electricity

                                ctx.beginPath();
                                const project = (p) => { // Quick local project calc
                                    const xRot = p.x * Math.cos(rotation) - p.z * Math.sin(rotation);
                                    const zRot = p.z * Math.cos(rotation) + p.x * Math.sin(rotation);
                                    const k = 250 / (250 + zRot);
                                    return { x: xRot * k, y: p.y * k };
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

                // --- LAYER 5: BRAIN WIREFRAME (Moved to TOP for Layout) ---
                // Drawn LAST to overlay habits and ensure structure is visible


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
        const canvas = canvasRef.current;
        const cx = canvas ? canvas.clientWidth / 2 : window.innerWidth / 2;
        const cy = canvas ? canvas.clientHeight / 2 : window.innerHeight / 2;

        // Inverse of Render Transform:
        // Screen = Center + (World - Camera) * Scale
        // World = Camera + (Screen - Center) / Scale
        return {
            x: view.x + (sx - cx) / view.scale,
            y: view.y + (sy - cy) / view.scale
        };
    };

    const worldToScreen = (wx, wy) => {
        const view = viewRef.current;
        const canvas = canvasRef.current;
        const cx = canvas ? canvas.clientWidth / 2 : window.innerWidth / 2;
        const cy = canvas ? canvas.clientHeight / 2 : window.innerHeight / 2;

        return {
            x: cx + (wx - view.x) * view.scale,
            y: cy + (wy - view.y) * view.scale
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
            // Max Zoom Limit: 3.0
            targetViewRef.current.scale = Math.max(0.05, Math.min(3.0, newScale));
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
        // Visual touch feedback removed per user request (2026-01-13)
        /*
        shockwavesRef.current.push({
            x: x,
            y: y,
            maxSize: 150 / scale,
            duration: 600,
            progress: 0,
            color: 'rgba(255, 255, 255, 0.5)'
        });
        */


        // Check if Habit Star Clicked
        let clickedStar = null;
        let isLabelHit = false;

        for (const s of starsRef.current) {
            if (s.type !== 'habit') continue;
            // VISUAL CLICK SYNC: Use exact rendered coordinates (includes drift, projection, etc)
            if (!s._visual) continue; // Skip if culled

            const { x: vx, y: vy, size: vSize } = s._visual;
            const dx = x - vx;
            const dy = y - vy;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Hit Radius: Use visual size + generous padding
            const baseHitRadius = vSize + 10;

            // 1. STAR BODY HIT
            if (dist < baseHitRadius) {
                clickedStar = s;
                isLabelHit = false;
                break;
            }

            // 2. LABEL HIT (Text)
            // Phase 37: Interactive Text Names
            if (scale > 1.2) {
                // Convert to Screen Space for Consistent Hit Box (Text constant 14px)
                const sdx = dx * scale;
                const sdy = dy * scale;
                const svSize = vSize * scale;

                // Text starts at Radius + 4px (Screen Pixels)
                // Allow clicking from radius edge (svSize)
                // Width: 200px (generous screen space for name)
                // Height: 30px (+/- 15px vertically)
                if (sdx > svSize && sdx < (svSize + 200) && Math.abs(sdy) < 15) {
                    clickedStar = s;
                    isLabelHit = true; // Flag as Label Click
                    break;
                }
            }
        }

        if (clickedStar) {
            // Colored Shockwave for habit - REMOVED per user request
            /*
            shockwavesRef.current.push({
                x: clickedStar.x,
                y: clickedStar.y,
                maxSize: 300,
                duration: 800,
                progress: 0,
                color: clickedStar.color
            });
            */

            // INTERACTION LOGIC:
            // If Label Clicked -> ALWAYS Go to Page (User Req)
            // If Star Clicked  -> Toggle Complete (Quick Action) OR Open if done
            if (isLabelHit) {
                onOpenDetail(clickedStar.habitData.id);
            } else {
                if (clickedStar.habitData.completedToday) {
                    onOpenDetail(clickedStar.habitData.id);
                } else {
                    onComplete(clickedStar.habitData.id);
                }
            }
        }
    };

    const handleWheel = (e) => {
        e.preventDefault();
        const zoomSensitivity = 0.0035;
        const delta = -e.deltaY * zoomSensitivity;
        const currentTargetScale = targetViewRef.current.scale;
        // Max Zoom Limit: 3.0 (User req: "Final Stage 4", Prevent infinite zoom)
        const newScale = Math.max(0.05, Math.min(3.0, currentTargetScale * (1 + delta)));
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
            targetViewRef.current.x = viewRef.current.x; // Sync target to follow drag immediately
            targetViewRef.current.y = viewRef.current.y;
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
