import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ACHIEVEMENTS } from '../../logic/AchievementEngine';

const ConstellationOverlay = ({ unlockedIds, onClose }) => {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: 'radial-gradient(circle at bottom, #1e293b, #0f172a 80%)',
                zIndex: 100,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(10px)'
            }}
        >
            {/* Close Button */}
            <button
                onClick={onClose}
                style={{
                    position: 'absolute',
                    top: '30px',
                    right: '30px',
                    background: 'transparent',
                    border: '1px solid rgba(255,255,255,0.2)',
                    color: 'white',
                    borderRadius: '50%',
                    width: '40px',
                    height: '40px',
                    cursor: 'pointer',
                    zIndex: 10
                }}
            >
                ✕
            </button>

            <h2 style={{
                position: 'absolute',
                top: '30px',
                left: '30px',
                color: 'var(--color-text-primary)',
                fontWeight: 200,
                letterSpacing: '0.1em'
            }}>
                Star Map
            </h2>

            {/* Star Canvas */}
            <div style={{
                position: 'relative',
                width: '90%',
                height: '80%',
                border: '1px solid rgba(255,255,255,0.05)',
                borderRadius: '20px',
                background: 'rgba(0,0,0,0.2)'
            }}>
                {/* Dynamic Connection Lines */}
                <svg style={{ position: 'absolute', width: '100%', height: '100%', pointerEvents: 'none', overflow: 'visible' }}>
                    {ACHIEVEMENTS.map(ach => {
                        if (!ach.connections) return null;
                        return ach.connections.map(targetId => {
                            const target = ACHIEVEMENTS.find(a => a.id === targetId);
                            if (!target) return null;

                            const isSourceUnlocked = unlockedIds.includes(ach.id);
                            const isTargetUnlocked = unlockedIds.includes(target.id);
                            const isConnected = isSourceUnlocked && isTargetUnlocked;

                            return (
                                <line
                                    key={`${ach.id}-${target.id}`}
                                    x1={`${ach.position.x}%`}
                                    y1={`${ach.position.y}%`}
                                    x2={`${target.position.x}%`}
                                    y2={`${target.position.y}%`}
                                    stroke={isConnected ? "var(--color-glow-primary)" : "rgba(255,255,255,0.05)"}
                                    strokeWidth={isConnected ? "2" : "1"}
                                    style={{
                                        transition: 'all 1s ease',
                                        filter: isConnected ? 'drop-shadow(0 0 5px var(--color-glow-primary))' : 'none'
                                    }}
                                />
                            );
                        });
                    })}
                </svg>

                {ACHIEVEMENTS.map(ach => {
                    const isUnlocked = unlockedIds.includes(ach.id);
                    return (
                        <div
                            key={ach.id}
                            style={{
                                position: 'absolute',
                                left: `${ach.position.x}%`,
                                top: `${ach.position.y}%`,
                                transform: 'translate(-50%, -50%)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '8px',
                                opacity: isUnlocked ? 1 : 0.3,
                                filter: isUnlocked ? 'none' : 'grayscale(100%) blur(1px)',
                                transition: 'all 0.5s ease',
                                cursor: 'pointer'
                            }}
                            title={ach.description}
                        >
                            <motion.div
                                whileHover={{ scale: 1.2 }}
                                style={{
                                    width: isUnlocked ? '32px' : '16px', // Larger stars
                                    height: isUnlocked ? '32px' : '16px',
                                    borderRadius: '50%',
                                    background: isUnlocked ? 'radial-gradient(circle at 30% 30%, #fff, var(--color-glow-primary))' : '#475569',
                                    boxShadow: isUnlocked ? '0 0 20px var(--color-glow-primary), 0 0 40px var(--color-glow-secondary)' : 'none',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: isUnlocked ? '16px' : '10px',
                                    border: isUnlocked ? '2px solid rgba(255,255,255,0.8)' : 'none',
                                    zIndex: 10
                                }}
                            >
                                {isUnlocked ? ach.icon : ''}
                            </motion.div>
                            <div style={{ textAlign: 'center', pointerEvents: 'none', zIndex: 11 }}>
                                <div style={{
                                    fontSize: '0.9rem',
                                    color: isUnlocked ? 'white' : 'transparent',
                                    fontWeight: 600,
                                    textShadow: '0 2px 4px rgba(0,0,0,0.8)'
                                }}>
                                    {ach.name}
                                </div>
                                {isUnlocked && (
                                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.7)', maxWidth: '120px', marginTop: '4px' }}>
                                        {ach.description}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </motion.div>
    );
};

export default ConstellationOverlay;
