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

    // State
    const [lodStage, setLodStage] = useState('MACRO'); // MACRO | MESO | MICRO
    const hoveredIdRef = useRef(null);
    // const [activeCategoryFilter, setActiveCategoryFilter] = useState(null); // Lifted to Dashboard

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
        let lastTime = 0; // For Delta Time

        const render = (timestamp) => {
            if (!lastTime) lastTime = timestamp;
            const deltaTime = timestamp - lastTime;
            lastTime = timestamp;

            // 1. Camera Physics
            const lerp = 0.1;
            viewRef.current.x += (targetViewRef.current.x - viewRef.current.x) * lerp;
            viewRef.current.y += (targetViewRef.current.y - viewRef.current.y) * lerp;
            viewRef.current.scale += (targetViewRef.current.scale - viewRef.current.scale) * lerp;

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
                    if (activeCategoryFilter) {
                        if (edge.facultyId === activeCategoryFilter) edgeOpacity = 0.5; // Bright if active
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
                    ctx.lineWidth = 0.5 * (activeCategoryFilter ? 1.5 : 1);
                    ctx.strokeStyle = edge.p1.color; // Use faculty color
                    ctx.globalAlpha = edgeOpacity * 0.4; // More subtle
                    ctx.beginPath();
                    ctx.moveTo(dx1, dy1);
                    ctx.lineTo(dx2, dy2);
                    ctx.stroke();

                });
                ctx.globalAlpha = 1.0; // Reset
            }
            // --- Phase 39: Cinematic Signal System ---
            // Only active in MESO/MICRO views AND when a Category is Selected
            if (scale >= 1.0 && activeCategoryFilter) {
                // 1. Spawn Signals
                const now = Date.now();
                if (now - lastSignalTimeRef.current > (900 + Math.random() * 900)) { // 900-1800ms
                    // Filter edges for the active faculty
                    const activeEdges = constellationEdgesRef.current.filter(e => e.facultyId === activeCategoryFilter);

                    if (activeEdges.length > 0) {
                        const edge = activeEdges[Math.floor(Math.random() * activeEdges.length)];
                        // Direction: 50/50
                        const reverse = Math.random() > 0.5;
                        signalsRef.current.push({
                            id: `sig_${now}`,
                            startNode: reverse ? edge.p2 : edge.p1,
                            endNode: reverse ? edge.p1 : edge.p2,
                            startTime: now,
                            duration: 600 + Math.random() * 600, // 600-1200ms
                            progress: 0,
                            color: edge.p1.color // Inherit color
                        });
                        lastSignalTimeRef.current = now;
                    }
                }

                // 2. Update & Draw Signals
                ctx.lineWidth = 2; // Trail width

                signalsRef.current = signalsRef.current.filter(sig => {
                    // Update Progress
                    sig.progress += deltaTime / sig.duration;

                    if (sig.progress >= 1.0) {
                        // Impact!
                        sig.endNode.pulse = 1.0;
                        return false; // Remove
                    }

                    // Calculate Position (using PROJECTED Coords)
                    const startPos = project3D(sig.startNode);
                    const endPos = project3D(sig.endNode);

                    // Interpolate in Projected Space
                    const currentX = startPos.x + (endPos.x - startPos.x) * sig.progress;
                    const currentY = startPos.y + (endPos.y - startPos.y) * sig.progress;

                    // Note: Context is ALREADY transformed (translated/scaled), so we draw at projected world coords directly.
                    // DO NOT use worldToScreen here.
                    const screenPos = { x: currentX, y: currentY };

                    // Tail Calculation
                    const tailLag = 0.15;
                    const tailProgress = Math.max(0, sig.progress - tailLag);
                    const tailX = startPos.x + (endPos.x - startPos.x) * tailProgress;
                    const tailY = startPos.y + (endPos.y - startPos.y) * tailProgress;

                    const screenTail = { x: tailX, y: tailY };

                    // Removed generic tail calc above, integrated logic
                    // const screenTail = worldToScreen(tailX, tailY); // Replaced

                    // Gradient
                    const gradient = ctx.createLinearGradient(screenPos.x, screenPos.y, screenTail.x, screenTail.y);
                    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)'); // Head
                    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');   // Tail

                    ctx.strokeStyle = gradient;
                    ctx.beginPath();
                    ctx.moveTo(screenTail.x, screenTail.y);
                    ctx.lineTo(screenPos.x, screenPos.y);
                    ctx.stroke();

                    // Draw Orb
                    ctx.fillStyle = '#ffffff';
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = sig.color;
                    ctx.beginPath();
                    ctx.arc(screenPos.x, screenPos.y, 2 * scale, 0, Math.PI * 2); // Scales slightly with zoom
                    ctx.fill();
                    ctx.shadowBlur = 0;

                    return true;
                });
            }

            starsRef.current.forEach(star => {
                // Apply Pulse Logic
                if (star.type === 'habit' && star.pulse > 0.01) {
                    star.pulse *= 0.92; // Fast decay
                } else {
                    star.pulse = 0;
                }

                // FILTER LOGIC (Constellation Mode)
                let opacity = 1.0;
                if (activeCategoryFilter) {
                    if (star.type === 'habit' && star.facultyId === activeCategoryFilter) {
                        opacity = 1.0; // Highlight
                    } else {
                        opacity = 0.05; // Dim others
                    }
                }

                if (opacity < 0.01) return;
                ctx.globalAlpha = opacity;

                // Y-Axis Rotation (Fixed)
                const xRot = star.baseX * Math.cos(rotation) - star.z * Math.sin(rotation);
                const zRot = star.z * Math.cos(rotation) + star.baseX * Math.sin(rotation);
                const x = xRot * breathing;
                const y = star.baseY * breathing;
                const z = zRot * breathing * depthInfluence;

                const scaleFactor = 250 / (250 + z);
                const drawX = x * scaleFactor;
                const drawY = y * scaleFactor;
                let drawSize = star.size * scaleFactor; // Original drawSize

                if (drawSize > 0) {
                    // Phase 36: Star Evolution Visuals
                    let finalOpacity = opacity;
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
                    }

                    if (finalOpacity < 0.01) return;
                    ctx.globalAlpha = finalOpacity;

                    // Combined Glow Logic (Stage + Pulse)
                    // Optimization: ShadowBlur is expensive at high zoom. 
                    // If zoom > 2.5, use "Fake Glow" (Transparent Circle) instead.
                    const pulseIntensity = star.pulse ? (15 * star.pulse) : 0;
                    const totalGlow = baseGlow + pulseIntensity;

                    if (totalGlow > 0) {
                        if (scale > 2.5) {
                            // FAKE GLOW (High Performance)
                            ctx.save();
                            ctx.globalAlpha = 0.2 * finalOpacity;
                            ctx.fillStyle = star.color;
                            ctx.beginPath();
                            // Glow radius roughly matches what shadowBlur would look like
                            ctx.arc(drawX, drawY, drawSize + (totalGlow * scale * 0.3), 0, Math.PI * 2);
                            ctx.fill();
                            ctx.restore();
                        } else {
                            // REAL SHADOW (Better Quality, Low Zoom)
                            // Clamp max blur to 30px to prevent GPU choke
                            ctx.shadowBlur = Math.min(30, totalGlow * scale);
                            ctx.shadowColor = star.color;
                        }
                    }

                    // Phase 39: Pulse Expansion (Already calc'd in drawSize)
                    // drawSize = (star.size * scaleFactor) * (1 + 0.08 * star.pulse); // Logic moved above

                    ctx.fillStyle = star.color;
                    ctx.beginPath();
                    ctx.arc(drawX, drawY, drawSize, 0, Math.PI * 2);
                    ctx.fill();

                    // Supernova Core
                    if (star.stage === 4) {
                        ctx.fillStyle = '#ffffff';
                        ctx.beginPath();
                        ctx.arc(drawX, drawY, drawSize * 0.4, 0, Math.PI * 2);
                        ctx.fill();
                    }

                    ctx.shadowBlur = 0; // Reset

                    // Phase 35: Habit Titles in Micro View
                    if (scale > 2.2 && star.type === 'habit') {
                        ctx.globalAlpha = opacity; // Ensure text fades if filtered
                        ctx.fillStyle = '#ffffff';
                        ctx.font = '400 4px "Outfit"'; // Tiny in world space, scales up
                        // Don't scale text too crazy, manually adjust?
                        // Actually, using world space font size implies it grows with zoom.
                        // But simple text might be unreadable.
                        // Let's use screen space text? No, world space attached to star.
                        // 4px world space at 2.2x zoom = ~9px. At 8x zoom = ~32px.
                        ctx.textAlign = 'left';
                        ctx.fillText(star.habitData.name, drawX + drawSize + 2, drawY + 1);
                    }
                }
            });
            ctx.globalAlpha = 1.0;
            ctx.globalCompositeOperation = 'source-over';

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

            // Base Hit Radius
            let hitRadius = s.size + 6;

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
