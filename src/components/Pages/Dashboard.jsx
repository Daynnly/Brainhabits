import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import NetworkCanvas from '../NeuralNetwork/NetworkCanvas';
import AddHabitModal from '../UI/AddHabitModal';
import DebugTimeControls from '../UI/DebugTimeControls';
import { audio } from '../Audio/SynthEngine';
import DashboardWidgets from '../UI/DashboardWidgets';
import LevelUpModal from '../UI/LevelUpModal';
import NeuralSparks from '../FX/NeuralSparks';
import BackgroundAmbiance from '../FX/BackgroundAmbiance';
import EmptyState from '../UI/EmptyState';
import ConstellationOverlay from '../Gamification/ConstellationOverlay';
import { checkAchievements, calculateStats } from '../../logic/AchievementEngine';
import { generateDemoData } from '../../logic/DemoDataGenerator';
import { FACULTIES } from '../../logic/Faculties';

import PageTransition from '../UI/PageTransition';
import { AnimatePresence, motion } from 'framer-motion';

const hudVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
};

const fabVariants = {
    hidden: { scale: 0, opacity: 0 },
    visible: {
        scale: 1, opacity: 1,
        transition: {
            type: "spring",
            stiffness: 260,
            damping: 20,
            delay: 0.2
        }
    }
};

const Dashboard = ({ habits, onAddHabit, totalXP, onTimeTravel, onComplete, simulatedDate, onReset, levelUpEvent, onClearLevelUp, currentStage, exportData, importData, showDebug, setShowDebug }) => {
    const navigate = useNavigate();
    const activeHabits = habits.filter(h => !h.archived);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const [isLevelUpOpen, setIsLevelUpOpen] = useState(false);
    const [isStarMapOpen, setIsStarMapOpen] = useState(false);
    const [unlockedAchievements, setUnlockedAchievements] = useState([]);
    const [newUnlock, setNewUnlock] = useState(null);
    const [categoryFilter, setCategoryFilter] = useState(null);

    const prevStageIdRef = useRef(currentStage?.id);
    const sparksRef = useRef(null);

    // Audio Init
    useEffect(() => {
        const handleInteraction = () => {
            audio.init();
            window.removeEventListener('click', handleInteraction);
        };
        window.addEventListener('click', handleInteraction);
        return () => window.removeEventListener('click', handleInteraction);
    }, []);

    // Achievements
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

    // Level Up
    useEffect(() => {
        if (currentStage && prevStageIdRef.current !== currentStage.id) {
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
                <BackgroundAmbiance />

                {/* --- HEADER --- */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={hudVariants}
                    style={{ position: 'absolute', top: '40px', left: '40px', zIndex: 10, pointerEvents: 'none' }}
                >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px' }}>
                        <div>
                            <h1 style={{
                                margin: 0,
                                fontSize: '2.5rem',
                                fontWeight: '200',
                                letterSpacing: '-0.02em', // Tighter
                                color: 'var(--color-text-primary)',
                                fontFamily: 'var(--font-family-main)',
                                lineHeight: '1.1'
                            }}>
                                {new Date(simulatedDate).toLocaleDateString('en-US', { weekday: 'long' })}
                            </h1>
                            <div style={{
                                color: 'var(--color-text-secondary)',
                                fontSize: '1rem',
                                letterSpacing: '0.05em',
                                marginTop: '4px',
                                textTransform: 'uppercase',
                                opacity: 0.7
                            }}>
                                {new Date(simulatedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                            </div>
                        </div>
                    </div>
                </motion.div>


                {/* --- RIGHT UTILS --- */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={hudVariants}
                    style={{ position: 'absolute', top: '40px', right: '40px', zIndex: 10, display: 'flex', gap: '12px' }}
                >
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsStarMapOpen(true)}
                        className="glass-panel"
                        style={{ height: '44px', padding: '0 20px', cursor: 'pointer', color: 'var(--color-glow-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                        <span>✨ Constellations</span>
                    </motion.button>
                </motion.div>


                {/* --- NETWORK CANVAS --- */}
                <NetworkCanvas
                    habits={activeHabits}
                    totalXP={totalXP}
                    currentStage={currentStage}
                    onComplete={onComplete}
                    onTimeTravel={onTimeTravel}
                    onOpenDetail={handleOpenDetail}
                    categoryFilter={categoryFilter}
                />

                {activeHabits.length === 0 && <EmptyState />}

                {/* --- ORBITAL DOCK CATEGORIES --- */}
                <div className="orbital-dock">
                    {FACULTIES.map(f => {
                        const isActive = categoryFilter === f.id;
                        return (
                            <motion.button
                                key={f.id}
                                onClick={() => setCategoryFilter(isActive ? null : f.id)}
                                whileHover={{ y: -5 }}
                                whileTap={{ scale: 0.9 }}
                                style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    backgroundColor: isActive ? f.color : 'rgba(255, 255, 255, 0.05)',
                                    border: `1px solid ${isActive ? f.color : 'rgba(255, 255, 255, 0.1)'}`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    cursor: 'pointer',
                                    boxShadow: isActive ? `0 0 20px ${f.color}` : 'none'
                                }}
                                title={f.label}
                            >
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: f.color }} />
                            </motion.button>
                        );
                    })}
                </div>

                {/* --- MAIN FAB --- */}
                <motion.div
                    className="fab-container"
                    initial="hidden"
                    animate="visible"
                    variants={fabVariants}
                >
                    <motion.button
                        className="fab-button"
                        onClick={() => setIsAddModalOpen(true)}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        +
                    </motion.button>
                </motion.div>

                {/* --- EFFECTS & MODALS --- */}
                <NeuralSparks ref={sparksRef} />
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

                {/* --- DEBUG CONTROLS (Keep minimal) --- */}
                <div style={{ position: 'fixed', bottom: 10, left: 10, zIndex: 1000, opacity: 0.1 }}>
                    <button onClick={() => setShowDebug(!showDebug)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '0.6rem', cursor: 'pointer' }}>
                        DEBUG
                    </button>
                </div>
                {showDebug && (
                    <div className="glass-panel" style={{ position: 'absolute', bottom: '100px', left: '20px', padding: '1.5rem', zIndex: 200, color: 'white' }}>
                        <DebugTimeControls simulatedDate={simulatedDate} onAdvanceTime={onTimeTravel} onReset={onReset} />
                    </div>
                )}
            </div>
        </PageTransition >
    );
};

export default Dashboard;
