import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useHabitData } from '../../hooks/useHabitData';
import { getWeeklyTrend } from '../../logic/HabitStats';
import { calculateStreak } from '../../logic/HabitEngine';
import PageTransition from '../UI/PageTransition';
import BackgroundAmbiance from '../FX/BackgroundAmbiance';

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
    show: { opacity: 1, y: 0 }
};

const HabitListPage = ({ habits }) => {
    const navigate = useNavigate();
    const { simulatedDate, archiveHabit } = useHabitData(); // Get date context

    const weeklyTrend = getWeeklyTrend(habits, simulatedDate);

    return (
        <PageTransition>
            <div style={{
                position: 'relative', // Changed for absolute background
                minHeight: '100vh',
                background: 'var(--color-bg-deep)',
                color: 'var(--color-text-primary)',
                overflow: 'hidden' // Contain background
            }}>
                <BackgroundAmbiance /> {/* Added Background */}

                <div style={{
                    position: 'relative', // Ensure content is above background
                    zIndex: 1,
                    padding: '2rem',
                    paddingTop: 'calc(2rem + env(safe-area-inset-top))',
                    paddingBottom: 'env(safe-area-inset-bottom)',
                    paddingLeft: 'max(2rem, env(safe-area-inset-left))',
                    paddingRight: 'max(2rem, env(safe-area-inset-right))'
                }}>
                    <header style={{ marginBottom: '3rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                            <button
                                onClick={() => navigate('/')}
                                style={{
                                    background: 'var(--color-panel-bg)',
                                    border: '1px solid var(--color-panel-border)',
                                    color: 'var(--color-text-primary)',
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.2rem',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                            >
                                ←
                            </button>
                            <div>
                                <h1 style={{ margin: 0, fontSize: '2rem', fontWeight: 200, letterSpacing: '0.05em' }}>Your Journey</h1>
                                <p style={{ margin: '0.5rem 0 0 0', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>Reflecting on your consistency.</p>
                            </div>
                        </div>

                        {/* Timeline Visualization */}
                        <div style={{
                            background: 'rgba(0,0,0,0.1)',
                            borderRadius: '24px',
                            padding: '1.5rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem',
                            border: '1px solid var(--color-panel-border)'
                        }}>
                            <span style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Last 7 Days Activity</span>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '60px' }}>
                                {weeklyTrend.map((day, i) => (
                                    <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flex: 1 }}>
                                        <div style={{
                                            width: '8px',
                                            height: '40px', // Max height container
                                            display: 'flex',
                                            alignItems: 'flex-end',
                                            borderRadius: '4px',
                                            background: 'rgba(255,255,255,0.05)'
                                        }}>
                                            <div style={{
                                                width: '100%',
                                                height: `${Math.min(100, day.count * 20)}%`, // Scale logic
                                                minHeight: day.count > 0 ? '4px' : '0',
                                                background: day.count > 0 ? 'var(--color-glow-primary)' : 'transparent',
                                                borderRadius: '4px',
                                                opacity: 0.8 + (day.intensity * 0.2),
                                                transition: 'height 0.5s ease'
                                            }} />
                                        </div>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{day.day}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </header>

                    <motion.div
                        variants={container}
                        initial="hidden"
                        animate="show"
                        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}
                    >
                        {habits.filter(h => !h.archived).map(habit => {
                            const streak = calculateStreak(habit.history || []);
                            return (
                                <motion.div
                                    variants={item}
                                    key={habit.id}
                                    onClick={() => navigate(`/habit/${habit.id}`)}
                                    style={{
                                        background: 'var(--color-panel-bg)',
                                        border: '1px solid var(--color-panel-border)',
                                        borderRadius: '32px',
                                        padding: '2.5rem',
                                        cursor: 'pointer',
                                        transition: 'all 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        backdropFilter: 'blur(20px)',
                                        boxShadow: 'var(--shadow-soft)'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'translateY(-8px)';
                                        e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.2)';
                                        e.currentTarget.style.borderColor = 'var(--color-glow-primary)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.1)';
                                        e.currentTarget.style.borderColor = 'var(--color-panel-border)';
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                        <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 400, color: 'var(--color-glow-secondary)' }}>
                                            {habit.name}
                                        </h3>
                                        <div style={{
                                            background: 'rgba(0,0,0,0.2)',
                                            padding: '4px 12px',
                                            borderRadius: '12px',
                                            fontSize: '0.85rem',
                                            color: streak > 2 ? 'var(--color-glow-primary)' : 'var(--color-text-secondary)'
                                        }}>
                                            {streak} Days
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                        <span>Pathway Strength</span>
                                        <span>{Math.round(habit.strength * 100)}%</span>
                                    </div>

                                    <div style={{
                                        width: '100%',
                                        height: '6px',
                                        background: 'rgba(0,0,0,0.3)',
                                        borderRadius: '3px',
                                        overflow: 'hidden'
                                    }}>
                                        <div style={{
                                            width: `${habit.strength * 100}%`,
                                            height: '100%',
                                            background: 'linear-gradient(90deg, var(--color-neural-idle), var(--color-neural-active))',
                                            boxShadow: '0 0 15px var(--color-glow-primary)',
                                            transition: 'width 0.5s ease'
                                        }} />
                                    </div>

                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (window.confirm('Archive this habit? It will disappear from your mindscape.')) {
                                                archiveHabit(habit.id);
                                            }
                                        }}
                                        style={{
                                            position: 'absolute',
                                            top: '1rem',
                                            right: '1rem',
                                            background: 'transparent',
                                            border: 'none',
                                            color: 'var(--color-text-secondary)',
                                            opacity: 0,
                                            cursor: 'pointer',
                                            fontSize: '0.8rem',
                                            transition: 'opacity 0.2s',
                                            zIndex: 5
                                        }}
                                        className="archive-btn"
                                    >
                                        Archive
                                    </button>
                                    <style>{`
                                    div:hover > .archive-btn {
                                        opacity: 0.5;
                                    }
                                    .archive-btn:hover {
                                        opacity: 1 !important;
                                        color: #f87171 !important;
                                    }
                                `}</style>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                </div>
            </div>
        </PageTransition>
    );
};

export default HabitListPage;
