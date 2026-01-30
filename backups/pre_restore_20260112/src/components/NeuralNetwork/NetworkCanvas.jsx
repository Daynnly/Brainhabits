import React, { useRef, useEffect, useState } from 'react';
import { audio } from '../Audio/SynthEngine';
import { calculateStreak } from '../../logic/HabitEngine';
import { FACULTIES, mapHabitToFaculty } from '../../logic/Faculties';

// --- CONSTANTS: THE 7 FACULTIES ---
// Removed local definition, using import.



// Helper: Map Habit to Faculty
// Helper: Map Habit to Faculty
// Logic moved to src/logic/Faculties.js

const NetworkCanvas = ({ habits, totalXP = 0, currentStage, onComplete, onTimeTravel, onOpenDetail, categoryFilter }) => {
    const canvasRef = useRef(null);

    // Camera & Transform
    const viewRef = useRef({ x: 0, y: 0, scale: 0.3 }); // Start MACRO (Centered at Universe Origin)
    const targetViewRef = useRef({ x: 0, y: 0, scale: 0.3 });
    const isDraggingRef = useRef(false);
    const lastMouseRef = useRef({ x: 0, y: 0 });
    // Touch Physics
    const touchRef = useRef({ lastDist: 0, isPinching: false });

    // Physics Assets
    const starsRef = useRef([]); // Macro: Combined Stars + Habits
    const cortexNodesRef = useRef([]); // Super Macro Points
    const cortexEdgesRef = useRef([]); // Super Macro Lines
    const constellationEdgesRef = useRef([]); // Phase 37: Constellation Connections
    const messengersRef = useRef([]); // Synaptic signals
    const signalsRef = useRef([]); // Phase 39: Cinematic Signals
    const lastSignalTimeRef = useRef(0);
    const universeStartTimeRef = useRef(Date.now());

    // State
    const [lodStage, setLodStage] = useState('MACRO'); // MACRO | MESO | MICRO
    const hoveredIdRef = useRef(null);
    // const [activeCategoryFilter, setActiveCategoryFilter] = useState(null); // Lifted to Dashboard

    useEffect(() => {
        // --- Phase 47: Cinematic Focus (Auto-Camera) ---
        if (!canvasRef.current || !categoryFilter) {
            // Return to Galaxy View (Center)
            if (canvasRef.current) {
                targetViewRef.current = { x: canvasRef.current.width / 2, y: canvasRef.current.height / 2, scale: 1.0 };
            }
        } else {
            // Focus on Territory
            const FACULTY_POSITIONS = {
                'biology': { x: -230, y: -100 },
                'personality': { x: 0, y: 280 },
                'metacognition': { x: 230, y: 150 },
                'motivation': { x: 0, y: 0 },
                'sociality': { x: -230, y: 150 },
                'cognition': { x: 0, y: -250 },
                'emotion': { x: 230, y: -100 }
            };

            const target = FACULTY_POSITIONS[categoryFilter];
            if (target) {
                const focusScale = 1.6;
                const centerX = canvasRef.current.width / 2;
                const centerY = canvasRef.current.height / 2;

                targetViewRef.current = {
                    x: centerX - (target.x * focusScale),
                    y: centerY - (target.y * focusScale),
                    scale: focusScale
                };
            }
        }
    }, [categoryFilter]);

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
        // 1. Generate "Habit Stars" (Colored by Category)
        const today = new Date();
        habits.forEach(habit => {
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

            // Size based on Stage
            let baseSize = 1.0;
            if (stage === 1) baseSize = 0.8;
            if (stage === 2) baseSize = 1.2;
            if (stage === 3) baseSize = 1.6;
            if (stage === 4) baseSize = 2.2;

            stars.push({
                x, y,
                baseX: x, baseY: y,
                z,
                size: baseSize + Math.random() * 0.4,
                color: faculty.color,
                phase: Math.random() * Math.PI * 2,
                type: 'habit',
                habitData: habit,
                facultyId: facultyId,

                stage: stage, // 1, 2, 3, 4
                pulse: 0.0, // Phase 39: Heartbeat Reaction
                pulseDecay: 0.0 // Velocity of pulse
            });
        });

        // 2. Generate "Filler Stars" (Neutral)
        let attempts = 0;
        // Target density around 2000
        while (stars.length < 2000 && attempts < 20000) {
            attempts++;
            const x = (Math.random() - 0.5) * genBounds;
            const y = (Math.random() - 0.5) * genBounds * 0.9;
            const z = (Math.random() - 0.5) * genBounds;

            if (isPointInBrain(x, y)) {
                stars.push({
                    x, y,
                    baseX: x, baseY: y,
                    z,
                    size: 0.1 + Math.random() * 0.7, // Tiny
                    color: `rgba(255, 255, 255, ${0.15 + Math.random() * 0.3})`, // Faint White
                    phase: Math.random() * Math.PI * 2,
                    type: 'filler'
                });
            }
        }
        starsRef.current = stars;

        // PHASE 37: CONSTELLATION LINES
        // Connect stars of the same faculty to form a constellation graph
        const constellationEdges = [];
        const habitStars = stars.filter(s => s.type === 'habit');

        // Group by Faculty
        const facultyGroups = {};
        habitStars.forEach(s => {
            if (!facultyGroups[s.facultyId]) facultyGroups[s.facultyId] = [];
            facultyGroups[s.facultyId].push(s);
        });

        // For each group, connect nearest neighbors (Limit 2-3 connections per star)
        Object.values(facultyGroups).forEach(group => {
            if (group.length < 2) return;

            group.forEach((s1, idx) => {
                // Find all neighbors
                const potential = group.filter((s2, i2) => idx !== i2).map(s2 => {
                    const dist = Math.sqrt((s1.x - s2.x) ** 2 + (s1.y - s2.y) * 2);
                    return { s2, dist };
                });

                // Sort by distance
                potential.sort((a, b) => a.dist - b.dist);

                // Connect to closest 2
                potential.slice(0, 2).forEach(p => {
                    // Phase 37 Fix: Distance Limit to prevent cross-brain artifacts
                    if (p.dist > 350) return;

                    // Check if edge exists (undirected)
                    const exists = constellationEdges.some(e =>
                        (e.p1 === s1 && e.p2 === p.s2) || (e.p1 === p.s2 && e.p2 === s1)
                    );
                    if (!exists) {
                        const constEdge = { p1: s1, p2: p.s2, facultyId: s1.facultyId };
                        constellationEdges.push(constEdge);
                    }
                });
            });
        });
        constellationEdgesRef.current = constellationEdges;

        // D. Generate Super Macro Brain Structure (Wireframe)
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
        // Initial View Position (Centered)
        viewRef.current = { x: canvas.width / 2, y: canvas.height / 2, scale: 0.6 }; // Start zoomed out
        targetViewRef.current = { x: canvas.width / 2, y: canvas.height / 2, scale: 1.0 }; // Zoom in



        // --- Phase 46: The Big Bang (Startup Animation) ---
        // const universeStartTimeRef = useRef(Date.now()); // MOVED TO TOP LEVEL
        let lastTimeRef = { current: Date.now() }; // Initialize lastTimeRef for deltaTime calculation

        let frameCount = 0;

        const render = () => {
            frameCount++;
            if (!canvasRef.current) return;
            // ...

            // ...

            // Calculate Big Bang Progress (0 -> 1 over 2.5s)
            const timeSinceStart = (Date.now() - universeStartTimeRef.current) / 2500;
            if (timeSinceStart < 1.0) {
                // Ease Out Elastic
                const p = timeSinceStart;
                const c4 = (2 * Math.PI) / 3;
                bigBangScale = Math.pow(2, -10 * p) * Math.sin((p * 10 - 0.75) * c4) + 1;

                // Clamp start
                if (frameCount < 5) bigBangScale = 0;
                // Sonic Entrance
                if (frameCount === 10) {
                    audio.playLevelUp();
                }
            }
            // Wait, Elastic goes > 1. Let's use simple EaseOutExpo for "Explosion" feel
            // bigBangScale = (p === 1) ? 1 : 1 - Math.pow(2, -10 * p);


            const view = viewRef.current;
            const scale = view.scale;

            // Simplified LOD: Only Update State for Debug/Logic
            let newStage = lodStage;
            if (scale < 1.0) newStage = 'MACRO';
            else if (scale >= 1.0 && scale < 2.2) newStage = 'MESO'; // "Constellation View"
            else newStage = 'MICRO';
            if (newStage !== lodStage) setLodStage(newStage);

            // Clear
            ctx.setTransform(1, 0, 0, 1, 0, 0);

            // Prop Mapping
            const activeCategoryFilter = categoryFilter;

            const bgGradient = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 0, canvas.width / 2, canvas.height / 2, canvas.width);
            bgGradient.addColorStop(0, '#0f0c29');
            bgGradient.addColorStop(1, '#000000');
            ctx.fillStyle = bgGradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            const { x: camX, y: camY, scale: currentScale } = viewRef.current;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.translate(canvas.width / (2 * dpr), canvas.height / (2 * dpr));
            ctx.scale(currentScale, currentScale);
            ctx.translate(-camX, -camY);

            const rotation = 0;
            const breathing = 1 + 0.02 * Math.sin(timestamp * 0.0008);

            // Helper: 3D Projection to 2D
            const project3D = (star) => {
                const xRot = star.baseX * Math.cos(rotation) - star.z * Math.sin(rotation);
                const zRot = star.z * Math.cos(rotation) + star.baseX * Math.sin(rotation);
                const x = xRot * breathing;
                const y = star.baseY * breathing; // Y not affected by rotation here? (Original logic preserved)
                const z = zRot * breathing * depthInfluence;
                const scaleFactor = 250 / (250 + z);

                return {
                    x: x * scaleFactor,
                    y: y * scaleFactor,
                    scale: scaleFactor
                };
            };

            // --- LAYER 1: BRAIN WIREFRAME (Visible < 0.6) ---
            if (scale < 0.6) {
                const wireframeOpacity = Math.min(1, (0.6 - scale) * 2.5);
                if (wireframeOpacity > 0.05 && !activeCategoryFilter) {
                    ctx.globalAlpha = wireframeOpacity * 0.9;
                    ctx.lineWidth = 1.0;
                    ctx.strokeStyle = 'rgba(0, 200, 255, 0.4)';

                    const transformPoint = (p) => {
                        let px = p.x * breathing;
                        let py = p.y * breathing;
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

            // --- LAYER 2: UNIVERSE (Stars + Habits) ---
            // Persistent Visibility
            ctx.globalAlpha = 1.0;
            ctx.globalCompositeOperation = 'lighter';

            // Flattening for Brain Containment
            const depthInfluence = Math.min(1, Math.max(0, (scale - 0.4) * 3));

            // PHASE 37: CONSTELLATION MESH RENDER
            // Draw lines connecting habits
            if (constellationEdgesRef.current.length > 0) {
                constellationEdgesRef.current.forEach((edge, i) => {
                    // Filter Visibility
                    let edgeOpacity = 0.05; // Base faint visibility
                    if (categoryFilter) {
                        if (edge.facultyId === categoryFilter) edgeOpacity = 0.5; // Bright if active
                        else edgeOpacity = 0.0; // Hide others
                    }

                    if (edgeOpacity < 0.01) return;

                    // 3D Transform
                    const p1 = project3D(edge.p1);
                    const p2 = project3D(edge.p2);

                    const dx1 = p1.x;
                    const dy1 = p1.y;
                    const dx2 = p2.x;
                    const dy2 = p2.y;

                    // Refined Visuals
                    ctx.lineWidth = 0.5 * (categoryFilter ? 1.5 : 1);
                    ctx.strokeStyle = edge.p1.color; // Use faculty color
                    ctx.globalAlpha = edgeOpacity * 0.4; // More subtle

                    // --- Phase 49: Living Tendrils (Organic Curves) ---
                    // Instead of straight lines, use Quadratic Bezier with swaying control point
                    const midX = (dx1 + dx2) / 2;
                    const midY = (dy1 + dy2) / 2;

                    // Sway logic: Unique based on edge index 'i'
                    // Slower sway for "underwater" feel
                    const swayAmount = 10 * scale; // Scale with zoom
                    const swayX = Math.sin(timestamp * 0.001 + i) * swayAmount;
                    const swayY = Math.cos(timestamp * 0.0015 + i) * swayAmount;

                    ctx.beginPath();
                    ctx.moveTo(dx1, dy1);
                    // Control point is Midpoint + Sway
                    ctx.quadraticCurveTo(midX + swayX, midY + swayY, dx2, dy2);
                    ctx.stroke();

                });
                ctx.globalAlpha = 1.0; // Reset
            }

            Object.entries(FACULTY_POSITIONS).forEach(([id, data]) => {
                // Filter Logic: If filtering, hide others
                if (categoryFilter && categoryFilter !== id) return;

                // Project Logic (Simplified 3D to 2D)
                // We treat these as sitting on the Z=0 plane for the background aura
                const bx = data.x;
                const by = data.y;
                const bz = 0;

                const xRot = bx * Math.cos(rotation) - bz * Math.sin(rotation);
                const zRot = bz * Math.cos(rotation) + bx * Math.sin(rotation);

                const x = xRot * breathing;
                const y = by * breathing;
                const z = zRot * breathing * depthInfluence;

                const scaleFactor = 250 / (250 + z);
                const screenX = x * scaleFactor * viewRef.current.scale + viewRef.current.x;
                const screenY = y * scaleFactor * viewRef.current.scale + viewRef.current.y;
                const size = 180 * scaleFactor * viewRef.current.scale; // Large radius

                if (size > 0 && screenX > -size && screenX < canvas.width + size && screenY > -size && screenY < canvas.height + size) {
                    const gradient = ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, size);
                    // Very subtle 
                    gradient.addColorStop(0, `${data.color}22`); // ~13% opacity
                    gradient.addColorStop(0.6, `${data.color}05`); // ~2% opacity
                    gradient.addColorStop(1, 'transparent');

                    ctx.fillStyle = gradient;
                    ctx.beginPath();
                    ctx.arc(screenX, screenY, size, 0, Math.PI * 2);
                    ctx.fill();
                }
            });


            // --- Phase 45: The Abyss (Parallax Dust) ---
            // "Infinite Depth" - Particles that move slower than the foreground
            if (!starsRef.current.dust) {
                // Initialize Dust on first run of this block
                starsRef.current.dust = Array.from({ length: 40 }).map(() => ({
                    x: Math.random() * 2000 - 1000,
                    y: Math.random() * 2000 - 1000,
                    z: Math.random() * 2 + 1, // Depth factor (1 = far, 3 = close)
                    size: Math.random() * 1.5,
                    alpha: Math.random() * 0.3 + 0.1
                }));
            }

            starsRef.current.dust.forEach(p => {
                // Parallax Math: visibleX = worldX + (viewX / depth)
                // We inverse the view movement influence based on Z depth
                const paraX = p.x + (viewRef.current.x * (1 / p.z));
                const paraY = p.y + (viewRef.current.y * (1 / p.z));

                // Infinite Scroll Wrap
                // Simple modulus-like wrapping to keep them on screen
                const wrapW = canvas.width / viewRef.current.scale * 2; // World width approximation
                const wrapH = canvas.height / viewRef.current.scale * 2;

                // Actually, simple screen-space wrapping is easier for "background" feels
                // Let's project to screen first
                let screenX = (p.x * viewRef.current.scale) + viewRef.current.x * (1 / p.z);
                let screenY = (p.y * viewRef.current.scale) + viewRef.current.y * (1 / p.z);

                // Manual Modulo for screen Wrap
                const w = canvas.width;
                const h = canvas.height;

                // Floating drift for dust
                screenX += Math.sin(timestamp * 0.0001 * p.z) * 20;
                screenY += Math.cos(timestamp * 0.0001 * p.z) * 20;

                // Wrap logic (Naive)
                // If it goes off screen, we'd ideally warp it. 
                // But since they are tied to world coordinates (p.x), we can't just wrap screenX easily without "jumping".
                // Better approach: Just draw them as fixed world objects that are VERY far away.
                // Re-calculating:

                const depthScale = 1 / p.z; // 0.5 to 1.0
                const drawX = (p.x + viewRef.current.x * depthScale) * viewRef.current.scale + (canvas.width / 2); // Center offset
                const drawY = (p.y + viewRef.current.y * depthScale) * viewRef.current.scale + (canvas.height / 2);

                // Only draw if on screen
                if (drawX > -10 && drawX < w + 10 && drawY > -10 && drawY < h + 10) {
                    ctx.fillStyle = '#ffffff';
                    ctx.globalAlpha = p.alpha;
                    ctx.beginPath();
                    ctx.arc(drawX, drawY, p.size * viewRef.current.scale, 0, Math.PI * 2);
                    ctx.fill();
                }
            });

            // --- Phase 40: Synchronized Breathing ... (Existing code) ---
            const FACULTY_PHASES = {
                'biology': 0,
                'personality': Math.PI * 0.2,
                'metacognition': Math.PI * 0.4,
                'motivation': Math.PI * 0.6,
                'sociality': Math.PI * 0.8,
                'cognition': Math.PI * 1.0,
                'emotion': Math.PI * 1.2
            };

            starsRef.current.forEach(star => {
                // Apply Pulse Logic (Impact Ripple)
                if (star.type === 'habit' && star.pulse > 0.01) {
                    star.pulse *= 0.92;
                } else {
                    star.pulse = 0;
                }

                // FILTER LOGIC (Constellation Mode)
                let opacity = 1.0;
                if (activeCategoryFilter) {
                    if (star.type === 'habit' && star.facultyId === activeCategoryFilter) {
                        opacity = 1.0;
                    } else {
                        opacity = 0.05;
                    }
                }

                if (opacity < 0.01) return;

                // --- Synchronized Breathing Calculation ---
                // "Just like a team breathing together"
                let breath = 0;
                if (star.type === 'habit' && star.facultyId) {
                    const phase = FACULTY_PHASES[star.facultyId] || 0;
                    // Slow, deep breath: periodic 4 seconds
                    // Normalize sin(-1..1) to (0..1) for size/glow modulation
                    breath = (Math.sin(timestamp * 0.0015 + phase) + 1) * 0.5;
                }

                ctx.globalAlpha = opacity;

                // --- Phase 41: Organic Drift (Invisible Gravity) ---
                // Habits shouldn't be static; they should float like in zero-g
                let driftX = 0;
                let driftY = 0;
                let driftZ = 0;

                if (star.type === 'habit') {
                    // Unique random orbit based on ID/Phase
                    // We use three different frequencies to ensure non-repetitive chaotic flow
                    const t = timestamp * 0.0005;
                    const seed = star.phase * 100; // Use existing random phase as seed

                    driftX = Math.sin(t + seed) * 15 + Math.cos(t * 0.3 + seed) * 8;
                    driftY = Math.cos(t * 0.8 + seed) * 15 + Math.sin(t * 0.4 + seed) * 8;
                    driftZ = Math.sin(t * 0.5 + seed) * 15;
                }

                // Apply Drift to Base Coordinates BEFORE Rotation
                const currentBaseX = star.baseX + driftX;
                const currentBaseY = star.baseY + driftY;
                const currentBaseZ = star.z + driftZ;

                // Match bigBangScale to the one calculated in outer scope
                // Oops, I can't access bigBangScale inside the loop if I didn't pass it or if the loop is separate?
                // The loop is inside 'render'. 'bigBangScale' is inside 'render'. It IS accessible.

                // --- Phase 46: Big Bang Application ---
                // Apply expansion to the base coordinates effectively
                // But wait, x/y/z are derived from baseX/baseY.
                // We should scale the FINAL x/y/z.

                // Y-Axis Rotation
                const xRot = currentBaseX * Math.cos(rotation) - currentBaseZ * Math.sin(rotation);
                const zRot = currentBaseZ * Math.cos(rotation) + currentBaseX * Math.sin(rotation);

                // APPLY BIG BANG SCALE HERE
                const x = xRot * breathing * bigBangScale;
                const y = currentBaseY * breathing * bigBangScale;
                const z = zRot * breathing * depthInfluence * bigBangScale;

                const scaleFactor = 250 / (250 + z);
                // ...
                const drawX = x * scaleFactor;
                const drawY = y * scaleFactor;

                // Apply Breathing to Size: Expands by 20% on inhale
                let drawSize = star.size * scaleFactor * (1 + 0.2 * breath);

                // Add Pulse Impact
                drawSize += (15 * star.pulse * scaleFactor);

                if (drawSize > 0) {
                    let finalOpacity = opacity * (0.7 + 0.3 * breath);

                    if (finalOpacity < 0.01) return;
                    ctx.globalAlpha = finalOpacity;

                    // Draw Star Body
                    ctx.fillStyle = star.color;
                    ctx.beginPath();
                    ctx.arc(drawX, drawY, drawSize, 0, Math.PI * 2);
                    ctx.fill();

                    // Supernova Core (White hot center)
                    if (star.stage === 4) {
                        ctx.fillStyle = '#ffffff';
                        ctx.beginPath();
                        ctx.arc(drawX, drawY, drawSize * 0.5, 0, Math.PI * 2);
                        ctx.fill();
                    }

                    // Simple Halo for "Aura" (Performance friendly)
                    // Drawn only when breathing in deep (high breath value)
                    if (breath > 0.6) {
                        ctx.globalAlpha = finalOpacity * 0.3 * (breath - 0.5); // Fade in only at peak
                        ctx.fillStyle = star.color;
                        ctx.beginPath();
                        ctx.arc(drawX, drawY, drawSize * 1.5, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.globalAlpha = finalOpacity; // Restore
                    }

                    // Phase 35: Habit Titles
                    if (scale > 2.2 && star.type === 'habit') {
                        ctx.globalAlpha = opacity;
                        ctx.fillStyle = '#ffffff';
                        ctx.font = '400 4px "Outfit"';
                        ctx.textAlign = 'left';
                        ctx.fillText(star.habitData.name, drawX + drawSize + 2, drawY + 1);
                    }
                }
            });

            // --- Phase 48: Dopamine Spores (Reward Particles) ---
            if (starsRef.current.spores) {
                starsRef.current.spores = starsRef.current.spores.filter(spore => {
                    spore.life -= deltaTime;
                    if (spore.life <= 0) return false;

                    // Move
                    spore.x += spore.vx * deltaTime * 60; // 60fps norm
                    spore.y += spore.vy * deltaTime * 60;
                    spore.z += spore.vz * deltaTime * 60;

                    // Project
                    // Y-Axis Rotation
                    const xRot = spore.x * Math.cos(rotation) - spore.z * Math.sin(rotation);
                    const zRot = spore.z * Math.cos(rotation) + spore.x * Math.sin(rotation);

                    const z = zRot * breathing * depthInfluence * bigBangScale;
                    const scaleFactor = 250 / (250 + z);

                    const drawX = xRot * breathing * bigBangScale * scaleFactor;
                    const drawY = spore.y * breathing * bigBangScale * scaleFactor;

                    // Render
                    ctx.globalAlpha = spore.alpha * (Math.min(1, spore.life)); // Fade out
                    ctx.fillStyle = spore.color;
                    ctx.beginPath();
                    ctx.arc(drawX, drawY, spore.size * scaleFactor, 0, Math.PI * 2);
                    ctx.fill();

                    return true;
                });
            }

            ctx.globalAlpha = 1.0;
            ctx.globalCompositeOperation = 'source-over';

            // --- Phase 44: Kinetic Inertia Physics (Momentum) ---
            if (!isDraggingRef.current && touchRef.current.momentum) {
                // Apply Momentum
                viewRef.current.x += touchRef.current.vx;
                viewRef.current.y += touchRef.current.vy;
                targetViewRef.current.x += touchRef.current.vx;
                targetViewRef.current.y += touchRef.current.vy;

                // Friction (Decay) - "Heavy Fluid" feel
                touchRef.current.vx *= 0.92;
                touchRef.current.vy *= 0.92;

                // Stop threshold
                if (Math.abs(touchRef.current.vx) < 0.1 && Math.abs(touchRef.current.vy) < 0.1) {
                    touchRef.current.momentum = false;
                }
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
        // Stop any existing momentum
        touchRef.current.momentum = false;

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

            // Direct Manipulation (Move World)
            targetViewRef.current.x += dx;
            targetViewRef.current.y += dy;
            viewRef.current.x += dx;
            viewRef.current.y += dy;

            // Record Momentum
            touchRef.current.vx = dx;
            touchRef.current.vy = dy;
            touchRef.current.momentum = true;

            // Sonic Texture
            audio.playDragNoise();

            lastMouseRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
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

        // Check if Habit Star Clicked (in any view if visible)
        // With z-flattening, we should check closest.
        // Simple dist check.
        const hitRadius = 10 / scale; // Screen space hit area

        const clickedStar = starsRef.current.find(s => {
            if (s.type !== 'habit') return false;

            // Calculate distance in world space (ignoring Z for simplicity of click)
            const dx = x - s.x;
            const dy = y - s.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Base Hit Radius (Mobile Friendly)
            // Visual size + padding OR Minimum screen touch target (30px converted to world)
            let visualSize = s.size + 6;
            let touchMin = 30 / scale;
            let hitRadius = Math.max(visualSize, touchMin);

            // Phase 37: Interactive Text Names (Micro View)
            // If zoomed in, extend valid click area to the right for text
            if (scale > 2.2) {
                // Check if click is within text box to the right
                // Text starts at s.x + s.size. Lets assume text width ~ 80 units wide, 10 units high.
                if (dx > 0 && dx < 80 && Math.abs(dy) < 8) {
                    return true;
                }
            }

            return dist < hitRadius;
        });

        if (clickedStar) {
            // Sonic Texture: Organic Click
            audio.playOrganicClick();

            // --- Phase 48: Dopamine Spores (Reward Particles) ---
            if (!starsRef.current.spores) starsRef.current.spores = [];
            for (let i = 0; i < 24; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 0.5 + 0.2;
                starsRef.current.spores.push({
                    x: clickedStar.x,
                    y: clickedStar.y,
                    z: clickedStar.z,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    vz: (Math.random() - 0.5) * speed,
                    color: clickedStar.color,
                    size: Math.random() * 2 + 1,
                    life: 1.5 + Math.random(), // Seconds
                    alpha: 1.0
                });
            }

            // --- Phase 43: Sympathetic Resonance (Interaction Ripple) ---
            // "When you touch one, the whole family feels it."
            if (clickedStar.type === 'habit' && clickedStar.facultyId) {
                starsRef.current.forEach(s => {
                    if (s.type === 'habit' && s.facultyId === clickedStar.facultyId && s.id !== clickedStar.id) {
                        s.pulse = 0.5; // Secondary resonance pulse
                    }
                });
            }

            if (clickedStar.habitData.completedToday) {
                onOpenDetail(clickedStar.habitData.id);
            } else {
                onComplete(clickedStar.habitData.id);
                audio.playComplete(); // Success Sound!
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

            // Move View (Direct Drag: Mouse Right -> World Right)
            viewRef.current.x += dx;
            viewRef.current.y += dy;
            targetViewRef.current.x += dx;
            targetViewRef.current.y += dy;

            // Record Momentum Velocity
            touchRef.current.vx = dx;
            touchRef.current.vy = dy;
            touchRef.current.momentum = true;

            // Sonic Texture: Drag Noise (Paper/Sand friction)
            audio.playDragNoise();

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
        </>
    );
};

export default NetworkCanvas;
