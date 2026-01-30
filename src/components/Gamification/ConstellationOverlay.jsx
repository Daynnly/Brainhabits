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
                {/* Connection Lines (Static for now, could be dynamic logic) */}
                <svg style={{ position: 'absolute', width: '100%', height: '100%', pointerEvents: 'none' }}>
                    {/* Example Line: Spark -> Binary Star -> Trinity */}
                    <line x1="50%" y1="50%" x2="60%" y2="40%" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                    <line x1="60%" y1="40%" x2="70%" y2="35%" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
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
                                transition: 'all 0.5s ease'
                            }}
                        >
                            <motion.div
                                whileHover={{ scale: 1.2 }}
                                style={{
                                    width: isUnlocked ? '24px' : '16px',
                                    height: isUnlocked ? '24px' : '16px',
                                    borderRadius: '50%',
                                    background: isUnlocked ? 'var(--color-glow-primary)' : '#475569',
                                    boxShadow: isUnlocked ? '0 0 20px var(--color-glow-primary)' : 'none',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '12px'
                                }}
                            >
                                {isUnlocked ? '' : ''}
                            </motion.div>
                            <div style={{ textAlign: 'center', pointerEvents: 'none' }}>
                                <div style={{ fontSize: '0.8rem', color: isUnlocked ? 'white' : 'transparent', fontWeight: 500 }}>{ach.name}</div>
                                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.5)', maxWidth: '100px' }}>{isUnlocked ? ach.description : '???'}</div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </motion.div>
    );
};

export default ConstellationOverlay;
