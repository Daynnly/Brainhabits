import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = {
    'Cognition': { color: '#38BDF8', icon: '🧠' },
    'Emotion': { color: '#F472B6', icon: '❤️' },
    'Motivation': { color: '#F59E0B', icon: '🔥' },
    'Personality': { color: '#A78BFA', icon: '🎭' },
    'Sociality': { color: '#34D399', icon: '🤝' },
    'Biology': { color: '#EF4444', icon: '🧬' },
    'Metacognition': { color: '#64748B', icon: '👁️' }
};

const AddHabitModal = ({ isOpen, onClose, onAdd }) => {
    const [name, setName] = useState('');
    const [category, setCategory] = useState(null);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (name.trim() && category) {
            onAdd(name, category);
            setName('');
            setCategory(null);
            // onClose(); // Handled by parent or leave open? Usually close.
        }
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 200, pointerEvents: 'none' // Allow clicks to pass through background if needed, but usually we want a blocker
        }}>
            {/* Backdrop */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                style={{
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                    background: 'rgba(0, 0, 0, 0.6)',
                    backdropFilter: 'blur(8px)',
                    pointerEvents: 'auto'
                }}
            />

            {/* Modal Content */}
            <motion.div
                initial={{ scale: 0.8, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.8, opacity: 0, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                style={{
                    pointerEvents: 'auto',
                    background: 'rgba(10, 12, 18, 0.8)',
                    padding: '3rem',
                    borderRadius: '40px',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), inset 0 0 0 1px rgba(255, 255, 255, 0.1)',
                    width: '90%',
                    maxWidth: '420px',
                    textAlign: 'center',
                    backdropFilter: 'blur(20px)',
                    position: 'relative',
                    overflow: 'hidden'
                }}
            >
                {/* Subtle sheen */}
                <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)'
                }} />

                <h2 style={{
                    marginTop: 0, marginBottom: '2rem',
                    color: 'var(--color-text-primary)',
                    fontWeight: 200, letterSpacing: '0.1em', fontSize: '1.2rem',
                    textTransform: 'uppercase', opacity: 0.8
                }}>
                    New Mental Pathway
                </h2>

                <form onSubmit={handleSubmit}>
                    {/* Minimalist Input */}
                    <div style={{ marginBottom: '2.5rem', position: 'relative' }}>
                        <input
                            autoFocus
                            type="text"
                            placeholder="What do you seek?"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '1rem 0',
                                border: 'none',
                                borderBottom: '1px solid rgba(255,255,255,0.1)',
                                background: 'transparent',
                                color: 'white',
                                fontSize: '1.5rem',
                                textAlign: 'center',
                                outline: 'none',
                                fontWeight: '300',
                                fontFamily: 'var(--font-family-main)'
                            }}
                        />
                        <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: name ? 1 : 0 }}
                            style={{
                                position: 'absolute', bottom: 0, left: 0, right: 0, height: '1px',
                                background: 'var(--color-glow-primary)',
                                originX: 0.5
                            }}
                        />
                    </div>

                    {/* Orbital Category Selection */}
                    <div style={{
                        display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1rem',
                        marginBottom: '3rem'
                    }}>
                        {Object.entries(CATEGORIES).map(([key, { color, icon }]) => {
                            const isSelected = category === key;
                            return (
                                <motion.button
                                    key={key}
                                    type="button"
                                    onClick={() => setCategory(key)}
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    animate={{
                                        scale: isSelected ? 1.2 : 1,
                                        opacity: category && !isSelected ? 0.3 : 1,
                                        boxShadow: isSelected ? `0 0 20px ${color}` : 'none'
                                    }}
                                    style={{
                                        width: '40px', height: '40px',
                                        borderRadius: '50%',
                                        border: `2px solid ${color}`,
                                        background: isSelected ? color : 'transparent',
                                        cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '1rem',
                                        color: isSelected ? '#000' : color,
                                        transition: 'background 0.3s'
                                    }}
                                    title={key}
                                >
                                    {isSelected ? icon : null}
                                </motion.button>
                            );
                        })}
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                background: 'transparent', border: 'none',
                                color: 'var(--color-text-secondary)',
                                cursor: 'pointer', fontSize: '0.9rem',
                                opacity: 0.6, letterSpacing: '0.05em'
                            }}
                        >
                            Dissolve
                        </button>

                        <motion.button
                            type="submit"
                            disabled={!name.trim() || !category}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            animate={{
                                opacity: (!name.trim() || !category) ? 0.3 : 1,
                                boxShadow: (!name.trim() || !category)
                                    ? 'none'
                                    : `0 0 30px ${CATEGORIES[category]?.color || 'var(--color-glow-primary)'}`
                            }}
                            style={{
                                padding: '0.8rem 2.5rem',
                                borderRadius: '999px',
                                border: 'none',
                                background: category ? CATEGORIES[category].color : 'var(--color-panel-bg)',
                                color: '#000',
                                fontWeight: '600',
                                letterSpacing: '0.1em',
                                cursor: (!name.trim() || !category) ? 'not-allowed' : 'pointer',
                                textTransform: 'uppercase',
                                fontSize: '0.9rem'
                            }}
                        >
                            Manifest
                        </motion.button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default AddHabitModal;
