import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import NetworkCanvas from '../NeuralNetwork/NetworkCanvas';
import AddHabitModal from '../UI/AddHabitModal';
import DebugTimeControls from '../UI/DebugTimeControls';
import { audio } from '../Audio/SynthEngine';
import DashboardWidgets from '../UI/DashboardWidgets';
import LevelUpModal from '../UI/LevelUpModal';
// import Confetti from '../FX/Confetti'; // Deprecated
import NeuralSparks from '../FX/NeuralSparks';
import BackgroundAmbiance from '../FX/BackgroundAmbiance';
import EmptyState from '../UI/EmptyState'; // Import
import ConstellationOverlay from '../Gamification/ConstellationOverlay';
import { checkAchievements, calculateStats } from '../../logic/AchievementEngine';
import { generateDemoData } from '../../logic/DemoDataGenerator'; // Import Generator
import { FACULTIES } from '../../logic/Faculties'; // Shared Config

import PageTransition from '../UI/PageTransition';
import { AnimatePresence, motion } from 'framer-motion';

const hudVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
};

const fabVariants = {
    hidden: { scale: 0, opacity: 0 },
    visible: { scale: 1, opacity: 1, transition: { type: "spring", stiffness: 260, damping: 20, delay: 0.5 } }
};

const Dashboard = ({ habits, onAddHabit, totalXP, onTimeTravel, onComplete, simulatedDate, onReset, levelUpEvent, onClearLevelUp, currentStage, exportData, importData, showDebug, setShowDebug }) => {
    const navigate = useNavigate();
    const activeHabits = habits.filter(h => !h.archived);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Missing States Added
    const [isLevelUpOpen, setIsLevelUpOpen] = useState(false);
    const [isStarMapOpen, setIsStarMapOpen] = useState(false); // Restored
    const [unlockedAchievements, setUnlockedAchievements] = useState([]); // Restored
    const [newUnlock, setNewUnlock] = useState(null); // Restored
    const [categoryFilter, setCategoryFilter] = useState(null); // Lifted State (Phase 38)

    const prevStageIdRef = useRef(currentStage?.id);
    const sparksRef = useRef(null); // Renamed from confettiRef

    // Audio Init on first interaction
    useEffect(() => {
        const handleInteraction = () => {
            audio.init();
            window.removeEventListener('click', handleInteraction);
        };
        window.addEventListener('click', handleInteraction);
        return () => window.removeEventListener('click', handleInteraction);
    }, []);

    // Check Achievements
    useEffect(() => {
        const stats = calculateStats(habits, totalXP);
        const newlyUnlocked = checkAchievements(stats, unlockedAchievements);

        if (newlyUnlocked.length > 0) {
            setUnlockedAchievements(prev => [...prev, ...newlyUnlocked]);
            setNewUnlock(newlyUnlocked[0]);
            audio.playLevelUp();
            setTimeout(() => setNewUnlock(null), 5000);
        }
    }, [habits, totalXP]);

    // Level Up Trigger
    useEffect(() => {
        if (currentStage && prevStageIdRef.current !== currentStage.id) {
            // Level Up Event!
            setIsLevelUpOpen(true);
            audio.playLevelUp();
            sparksRef.current?.trigger();
            prevStageIdRef.current = currentStage.id;
        }
    }, [currentStage]);

    const handleOpenDetail = (id) => {
        navigate(`/habit/${id}`);
    };

    return (
        <PageTransition>
            <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', background: 'var(--color-bg-deep)' }}>
                {/* 0. Ambient Background */}
                <BackgroundAmbiance />

                {/* Header - Functional & Atmospheric */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={hudVariants}
                    style={{
                        position: 'absolute',
                        top: '30px',
                        left: '30px',
                        zIndex: 10,
                        pointerEvents: 'none',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        {/* 1. Date & Context */}
                        <div>
                            <h1 style={{
                                margin: 0,
                                fontSize: '1.8rem',
                                fontWeight: '200',
                                letterSpacing: '0.02em',
                                color: 'var(--color-text-primary)',
                                fontFamily: '"Outfit", sans-serif'
                            }}>
                                {new Date(simulatedDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                            </h1>
                            <div style={{
                                color: 'var(--color-text-secondary)',
                                fontSize: '0.9rem',
                                letterSpacing: '0.05em',
                                marginTop: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                <span style={{ width: '8px', height: '8px', background: activeHabits.filter(h => !h.completedToday).length === 0 ? '#34D399' : '#F59E0B', borderRadius: '50%', display: 'inline-block' }} />
                                {activeHabits.filter(h => !h.completedToday).length === 0
                                    ? "All orbits aligned"
                                    : `${activeHabits.filter(h => !h.completedToday).length} intentions remaining`}
                            </div>
                        </div>

                        {/* 2. Neural Coherence Ring (XP) */}
                        <div style={{ position: 'relative', width: '50px', height: '50px' }}>
                            <svg width="50" height="50" style={{ transform: 'rotate(-90deg)' }}>
                                <circle cx="25" cy="25" r="20" stroke="rgba(255,255,255,0.1)" strokeWidth="4" fill="transparent" />
                                <circle
                                    cx="25" cy="25" r="20"
                                    stroke="var(--color-glow-primary)"
                                    strokeWidth="4"
                                    fill="transparent"
                                    strokeDasharray={125.6}
                                    strokeDashoffset={125.6 - (125.6 * (totalXP % 100) / 100)}
                                    style={{ transition: 'stroke-dashoffset 1s ease' }}
                                />
                            </svg>
                            <div style={{
                                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '0.7rem', color: 'var(--color-text-secondary)'
                            }}>
                                {currentStage.id}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Visual Depth: Vignette Overlay */}
                <div style={{
                    position: 'absolute',
                    top: 0, left: 0, width: '100%', height: '100%',
                    background: 'radial-gradient(circle at center, transparent 40%, rgba(15, 23, 42, 0.8) 100%)',
                    pointerEvents: 'none',
                    zIndex: 2
                }} />

                {/* HUD Widgets */}
                <DashboardWidgets habits={activeHabits} simulatedDate={simulatedDate} />

                {/* Right Controls - Glass Pills */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={hudVariants}
                    style={{
                        position: 'absolute',
                        top: '30px',
                        right: '30px',
                        zIndex: 10,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                    }}
                >
                    <motion.button
                        whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.1)' }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsStarMapOpen(true)}
                        style={{
                            background: 'var(--glass-surface)',
                            border: 'var(--glass-border)',
                            boxShadow: 'var(--glass-shadow), var(--glass-highlight)',
                            backdropFilter: 'var(--glass-backdrop)',
                            color: 'var(--color-glow-secondary)',
                            height: '44px',
                            padding: '0 16px',
                            borderRadius: 'var(--border-radius-pill)',
                            cursor: 'pointer',
                            fontSize: '1rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        <span>✨</span>
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.1)' }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/list')}
                        style={{
                            background: 'var(--glass-surface)',
                            border: 'var(--glass-border)',
                            boxShadow: 'var(--glass-shadow), var(--glass-highlight)',
                            backdropFilter: 'var(--glass-backdrop)',
                            color: 'var(--color-text-primary)',
                            height: '44px',
                            padding: '0 24px',
                            borderRadius: 'var(--border-radius-pill)',
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                            fontWeight: '500',
                            letterSpacing: '0.02em',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        <span>Journal</span>
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.1)' }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => audio.toggleMute()}
                        style={{
                            background: 'var(--glass-surface)',
                            border: 'var(--glass-border)',
                            boxShadow: 'var(--glass-shadow), var(--glass-highlight)',
                            backdropFilter: 'var(--glass-backdrop)',
                            color: 'var(--color-text-secondary)',
                            width: '44px',
                            height: '44px',
                            borderRadius: '50%',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1rem'
                        }}
                    >
                        ♫
                    </motion.button>
                </motion.div>

                {/* Network Canvas (The Brain) */}
                <NetworkCanvas
                    habits={activeHabits}
                    totalXP={totalXP}
                    currentStage={currentStage}
                    onComplete={onComplete}
                    onTimeTravel={onTimeTravel}
                    onOpenDetail={handleOpenDetail}
                    categoryFilter={categoryFilter}
                />

                {/* Empty State Overlay */}
                {activeHabits.length === 0 && <EmptyState />}

                {/* DOCKED CATEGORY UI (Shared Alignment Container) */}
                <div style={{
                    position: 'absolute',
                    bottom: '160px', // Matches previous NetworkCanvas position
                    left: '50%',
                    transform: 'translateX(-50%)',
                    display: 'flex',
                    gap: '12px', // FIXED GAP
                    zIndex: 100,
                    pointerEvents: 'auto',
                    marginLeft: '30px' // Manual Optical Adjustment
                }}>
                    {FACULTIES.map(f => {
                        const isActive = categoryFilter === f.id;
                        return (
                            <div
                                key={f.id}
                                onClick={() => setCategoryFilter(isActive ? null : f.id)}
                                style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    backgroundColor: isActive ? f.color : 'rgba(20, 20, 20, 0.6)',
                                    border: `2px solid ${f.color}`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease',
                                    boxShadow: isActive ? `0 0 15px ${f.color}` : 'none',
                                    opacity: categoryFilter && !isActive ? 0.4 : 1
                                }}
                                title={f.label}
                            >
                                <div style={{
                                    width: '12px',
                                    height: '12px',
                                    borderRadius: '50%',
                                    backgroundColor: f.color
                                }} />
                            </div>
                        );
                    })}
                </div>

                {/* Floating Action Button - Liquid Gradient */}
                <motion.button
                    initial="hidden"
                    animate="visible"
                    variants={fabVariants}
                    onClick={() => setIsAddModalOpen(true)}
                    style={{
                        position: 'absolute',
                        bottom: '50px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        background: 'radial-gradient(circle at 30% 30%, var(--color-glow-secondary), #d97706)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        boxShadow: '0 10px 40px rgba(245, 158, 11, 0.4), inset 0 2px 5px rgba(255,255,255,0.4)',
                        color: 'white',
                        fontSize: '2rem',
                        cursor: 'pointer',
                        zIndex: 20,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                    whileHover={{ scale: 1.1, boxShadow: '0 15px 50px rgba(245, 158, 11, 0.6), inset 0 2px 5px rgba(255,255,255,0.4)' }}
                    whileTap={{ scale: 0.9 }}
                >
                    +
                </motion.button>

                {/* Neural Sparks Component */}
                <NeuralSparks ref={sparksRef} />

                {/* Modals */}
                {/* Modals */}
                <AnimatePresence>
                    {isAddModalOpen && (
                        <AddHabitModal
                            isOpen={isAddModalOpen}
                            onClose={() => setIsAddModalOpen(false)}
                            onAdd={(name, cat) => {
                                onAddHabit(name, cat);
                                setIsAddModalOpen(false);
                            }}
                        />
                    )}
                    {isLevelUpOpen && (
                        <LevelUpModal
                            initialStage={currentStage}
                            onClose={() => setIsLevelUpOpen(false)}
                        />
                    )}
                    {isStarMapOpen && (
                        <ConstellationOverlay
                            unlockedIds={unlockedAchievements}
                            onClose={() => setIsStarMapOpen(false)}
                        />
                    )}
                </AnimatePresence>

                {/* Debug Toggle */}
                <div style={{ position: 'fixed', bottom: 10, left: 10, zIndex: 1000, opacity: 0.3 }}>
                    <button onClick={() => setShowDebug(!showDebug)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '0.7rem', cursor: 'pointer' }}>
                        DEBUG
                    </button>
                </div>

                {/* DEBUG / DATA CONTROLS */}
                {showDebug && (
                    <div style={{
                        position: 'absolute',
                        bottom: '100px',
                        left: '20px',
                        background: 'rgba(0,0,0,0.8)',
                        padding: '1rem',
                        borderRadius: '8px',
                        zIndex: 100,
                        color: '#fff',
                        maxWidth: '300px'
                    }}>
                        <h4 style={{ marginTop: 0 }}>Data & Time</h4>
                        <button onClick={() => setShowDebug(false)}>Hide Debug</button>
                        <hr style={{ borderColor: '#333' }} />
                        <div style={{ display: 'flex', gap: '5px', marginBottom: '5px' }}>
                            <button onClick={() => {
                                const json = exportData();
                                navigator.clipboard.writeText(json).then(() => alert("Data copied to clipboard!"));
                            }}>Copy Data JSON</button>
                            <button onClick={() => {
                                const json = prompt("Paste JSON data:");
                                if (json) {
                                    const res = importData(json);
                                    if (res.success) alert("Import Success! Reloading...");
                                    else alert("Import Failed: " + res.error);
                                }
                            }}>Import JSON</button>
                            <button onClick={() => {
                                if (confirm("Load PITCH MODE data? This will overwrite everything.")) {
                                    const demoHabits = generateDemoData();
                                    // Construct full data object compatible with importData
                                    const pitchData = JSON.stringify({
                                        habits: demoHabits,
                                        totalXP: 5000,
                                        userLevel: 10,
                                        unlockedAchievements: ["first_step", "three_day_streak", "seven_day_streak", "galaxy_mind"]
                                    });
                                    const res = importData(pitchData);
                                    if (res.success) alert("Pitch Mode Activated! Universe Expanded.");
                                    else alert("Pitch Mode Failed: " + res.error);
                                }
                            }} style={{ backgroundColor: '#d946ef', color: 'white', fontWeight: 'bold' }}>
                                🚀 Pitch Mode
                            </button>
                        </div>
                        <hr style={{ borderColor: '#333' }} />
                        <DebugTimeControls
                            simulatedDate={simulatedDate}
                            onAdvanceTime={onTimeTravel}
                            onReset={onReset}
                        />
                    </div>
                )}
            </div>
        </PageTransition >
    );
};

export default Dashboard;
