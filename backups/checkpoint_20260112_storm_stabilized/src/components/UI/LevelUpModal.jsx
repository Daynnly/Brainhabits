import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const LevelUpModal = ({ isOpen, level, onClose }) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <div style={{
                    position: 'fixed',
                    top: 0, left: 0, width: '100%', height: '100%',
                    zIndex: 2000,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'rgba(5, 17, 9, 0.8)',
                    backdropFilter: 'blur(10px)'
                }} onClick={onClose}>
                    <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        transition={{ type: 'spring', damping: 15 }}
                        style={{
                            background: 'var(--color-panel-bg)',
                            border: '1px solid var(--color-glow-primary)',
                            padding: '3rem',
                            borderRadius: '32px',
                            textAlign: 'center',
                            boxShadow: '0 0 50px var(--color-glow-primary)',
                            position: 'relative',
                            overflow: 'hidden'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Background Glitch Effect */}
                        <div style={{
                            position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%',
                            background: `radial-gradient(circle, ${level.color ? level.color + '33' : 'rgba(0,229,153,0.2)'} 0%, transparent 60%)`, // Use level color
                            animation: 'pulse 3s infinite alternate',
                            filter: 'blur(40px)'
                        }} />
                        <style>{`
                            @keyframes pulse {
                                0% { transform: scale(1); opacity: 0.5; }
                                100% { transform: scale(1.1); opacity: 0.8; }
                            }
                        `}</style>

                        <h2 style={{
                            fontSize: '2rem',
                            margin: '0 0 1rem 0',
                            color: level.color || 'var(--color-glow-primary)',
                            textShadow: `0 0 20px ${level.color || 'var(--color-glow-primary)'}`,
                            letterSpacing: '0.1em',
                            textTransform: 'uppercase'
                        }}>
                            {level.name ? `${level.name}` : `LEVEL ${level}`}
                        </h2>

                        <div style={{
                            fontSize: '1rem',
                            color: 'var(--color-text-primary)',
                            marginBottom: '2rem',
                            letterSpacing: '0.2em',
                            textTransform: 'uppercase'
                        }}>
                            Mindscape Evolved
                        </div>

                        <div style={{
                            fontSize: '1.1rem',
                            color: 'var(--color-text-secondary)',
                            lineHeight: '1.6',
                            maxWidth: '80%',
                            margin: '0 auto'
                        }}>
                            {level.description || "Neural coherence increased. Your mindscape is expanding."}
                        </div>

                        <button
                            onClick={onClose}
                            style={{
                                marginTop: '2rem',
                                background: level.color || 'var(--color-glow-primary)',
                                color: 'var(--color-bg-deep)',
                                border: 'none',
                                padding: '1rem 3rem',
                                borderRadius: '99px',
                                fontSize: '1rem',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                letterSpacing: '0.1em',
                                boxShadow: '0 0 20px rgba(0,229,153,0.4)'
                            }}
                        >
                            ACKNOWLEDGE
                        </button>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default LevelUpModal;
