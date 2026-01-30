import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import HabitCellCanvas from '../Visuals/HabitCellCanvas';
import ContributionHeatmap from '../Visuals/ContributionHeatmap';
import { calculateStreak } from '../../logic/HabitEngine';
import { motion } from 'framer-motion';
import PageTransition from '../UI/PageTransition';
import { audio } from '../Audio/SynthEngine';
import BackgroundAmbiance from '../FX/BackgroundAmbiance';

// ... (keep constants)

// Animation Variants
const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 50 } }
};

const HabitPage = ({ habits, completeHabit, archiveHabit, simulatedDate }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [isAnticipating, setIsAnticipating] = React.useState(false);

    const habit = habits.find(h => h.id === parseInt(id));

    if (!habit) {
        return <div style={{ color: 'white', padding: '50px', display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
            <div>Node disappeared.</div>
            <button onClick={() => navigate('/')} style={{ padding: '10px 20px', cursor: 'pointer' }}>Return to Center</button>
        </div>;
    }

    const streak = calculateStreak(habit.history);

    // Aesthetic Logic
    const CATEGORY_COLORS = {
        'Mind': '#00f0ff',   // Cyan
        'Body': '#f59e0b',   // Amber
        'Goal': '#ffffff',   // White
        'Default': '#94a3b8' // Slate
    };
    const getCategoryColor = (cat) => {
        const lower = (cat || '').toLowerCase();
        if (lower.includes('meditat') || lower.includes('read') || lower.includes('study') || lower.includes('journal')) return CATEGORY_COLORS.Mind;
        if (lower.includes('exercis') || lower.includes('run') || lower.includes('walk') || lower.includes('drink')) return CATEGORY_COLORS.Body;
        if (lower.includes('work') || lower.includes('code') || lower.includes('clean')) return CATEGORY_COLORS.Goal;
        return CATEGORY_COLORS.Default;
    };

    const brandColor = getCategoryColor(habit.category || habit.name);

    const getStatus = () => {
        if (habit.strength > 0.8) return { text: "THRIVING", color: brandColor };
        if (habit.strength > 0.4) return { text: "GROWING", color: brandColor };
        return { text: "FORMING", color: "#64748b" };
    };
    const status = getStatus();

    return (
        <PageTransition>
            <div style={{
                height: '100vh',
                background: 'var(--color-bg-deep)',
                display: 'flex',
                flexDirection: 'column',
                color: 'var(--color-text-primary)',
                position: 'relative',
                overflow: 'hidden' // Add overflow hidden
            }}>
                <BackgroundAmbiance /> {/* Add Background */}
                <header style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', zIndex: 10 }}>
                    <button
                        onClick={() => navigate('/')}
                        style={{
                            background: 'var(--color-panel-bg)',
                            border: '1px solid var(--color-panel-border)',
                            color: 'var(--color-text-primary)',
                            fontSize: '0.9rem',
                            cursor: 'pointer',
                            padding: '10px 24px',
                            borderRadius: '32px',
                            backdropFilter: 'blur(10px)',
                            letterSpacing: '0.05em'
                        }}
                    >
                        ← Return
                    </button>
                </header>

                <div style={{ flex: 1, position: 'relative' }}>
                    <HabitCellCanvas
                        habit={habit}
                        simulatedDate={simulatedDate}
                        isAnticipating={isAnticipating}
                    />


                    {/* Main Content Helper */}
                    <motion.div
                        variants={container}
                        initial="hidden"
                        animate="show"
                        style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            width: '100%',
                            maxWidth: '500px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '2rem',
                            height: '100%',
                            paddingTop: '80px', // Space for header
                            overflowY: 'auto',
                            paddingBottom: '40px',
                            scrollbarWidth: 'none' // Hide scrollbar
                        }}
                    >
                        <motion.div variants={item} style={{ textAlign: 'center', width: '100%' }}>
                            <h1 style={{ fontSize: '3rem', margin: '0 0 0.5rem 0', fontWeight: 100, letterSpacing: '0.05em' }}>{habit.name}</h1>
                            <div style={{
                                display: 'inline-block',
                                padding: '6px 16px',
                                borderRadius: '32px',
                                background: 'var(--color-panel-bg)',
                                border: '1px solid var(--color-panel-border)',
                                color: status.color,
                                fontWeight: '300',
                                letterSpacing: '0.2em',
                                fontSize: '0.8rem'
                            }}>
                                {status.text}
                            </div>
                        </motion.div>

                        <motion.div variants={item} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', width: '100%', padding: '0 1rem' }}>
                            <div style={{ background: 'var(--color-panel-bg)', padding: '1.5rem', borderRadius: '32px', backdropFilter: 'blur(20px)', border: '1px solid var(--color-panel-border)', textAlign: 'center' }}>
                                <div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>STREAK</div>
                                <div style={{ fontSize: '1.8rem', fontWeight: 200 }}>{streak}</div>
                            </div>
                            <div style={{ background: 'var(--color-panel-bg)', padding: '1.5rem', borderRadius: '32px', backdropFilter: 'blur(20px)', border: '1px solid var(--color-panel-border)', textAlign: 'center' }}>
                                <div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>VITALITY</div>
                                <div style={{ fontSize: '1.8rem', fontWeight: 200 }}>{Math.round(habit.strength * 100)}%</div>
                            </div>
                        </motion.div>

                        <motion.div variants={item}>


                            <button
                                onClick={() => {
                                    completeHabit(habit.id);
                                    audio.playComplete();
                                }}
                                disabled={status.text === "THRIVING" && false}
                                style={{
                                    padding: '1.5rem 4rem',
                                    background: 'rgba(255,255,255,0.03)',
                                    border: `1px solid ${brandColor}`,
                                    borderRadius: '999px',
                                    color: 'var(--color-text-primary)',
                                    fontWeight: '300',
                                    fontSize: '1.1rem',
                                    letterSpacing: '0.2em',
                                    cursor: 'pointer',
                                    boxShadow: isAnticipating ? `0 0 60px ${brandColor}, inset 0 0 20px ${brandColor}` : '0 0 20px rgba(0,0,0,0.2)',
                                    transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                                    textTransform: 'uppercase',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}
                                onMouseEnter={(e) => {
                                    setIsAnticipating(true);
                                    e.currentTarget.style.background = brandColor;
                                    e.currentTarget.style.color = 'var(--color-bg-deep)';
                                    e.currentTarget.style.transform = 'scale(1.02)';
                                }}
                                onMouseLeave={(e) => {
                                    setIsAnticipating(false);
                                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                                    e.currentTarget.style.color = 'var(--color-text-primary)';
                                    e.currentTarget.style.transform = 'scale(1)';
                                }}
                                onMouseDown={(e) => {
                                    e.currentTarget.style.transform = 'scale(0.98)';
                                }}
                                onMouseUp={(e) => {
                                    e.currentTarget.style.transform = 'scale(1.02)';
                                }}
                            >
                                <span style={{ position: 'relative', zIndex: 1 }}>Nourish</span>
                            </button>
                        </motion.div>

                        <motion.div variants={item} style={{ width: '100%', padding: '0 1rem', display: 'flex', justifyContent: 'center' }}>
                            <ContributionHeatmap habit={habit} simulatedDate={simulatedDate} />
                        </motion.div>

                        <motion.div variants={item} style={{ marginTop: 'auto' }}>
                            <button
                                onClick={() => {
                                    if (window.confirm('Archive this habit? It will disappear from your mindscape.')) {
                                        archiveHabit(habit.id);
                                        navigate('/');
                                    }
                                }}
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'var(--color-text-secondary)',
                                    fontSize: '0.8rem',
                                    opacity: 0.5,
                                    cursor: 'pointer',
                                    textDecoration: 'underline'
                                }}
                            >
                                Archive Orbit
                            </button>
                        </motion.div>
                    </motion.div>
                </div>
            </div>
        </PageTransition>
    );
};

export default HabitPage;
