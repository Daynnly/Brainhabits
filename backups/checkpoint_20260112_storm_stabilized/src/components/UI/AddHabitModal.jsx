import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = {
    'Cognition': '#38BDF8',
    'Emotion': '#F472B6',
    'Motivation': '#F59E0B',
    'Personality': '#A78BFA',
    'Sociality': '#34D399',
    'Biology': '#EF4444',
    'Metacognition': '#64748B'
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
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(10px)',
            zIndex: 200,
            padding: '20px'
        }}>
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                style={{
                    background: 'var(--color-bg-deep)',
                    padding: '2.5rem',
                    borderRadius: '32px',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.6), inset 0 0 20px rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--color-panel-border)',
                    width: '100%',
                    maxWidth: '350px',
                    textAlign: 'center',
                    backdropFilter: 'blur(30px)'
                }}
            >
                <h2 style={{
                    marginTop: 0,
                    marginBottom: '1.5rem',
                    color: 'var(--color-text-primary)',
                    fontWeight: 200,
                    letterSpacing: '0.05em',
                    fontSize: '1.5rem'
                }}>New Mindset</h2>

                <form onSubmit={handleSubmit}>
                    <input
                        autoFocus
                        type="text"
                        placeholder="Intention (e.g. Meditation)"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '1rem',
                            borderRadius: '16px',
                            border: '1px solid var(--color-panel-border)',
                            background: 'var(--color-panel-bg)',
                            color: 'var(--color-text-primary)',
                            fontSize: '1rem',
                            marginBottom: '1.5rem',
                            outline: 'none',
                            textAlign: 'center'
                        }}
                    />

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1.5rem' }}>
                        {Object.entries(CATEGORIES).map(([key, color]) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setCategory(key)}
                                style={{
                                    padding: '0.5rem',
                                    borderRadius: '12px',
                                    border: `1px solid ${category === key ? color : 'var(--color-panel-border)'}`,
                                    background: category === key ? color : 'rgba(0,0,0,0.2)',
                                    color: category === key ? '#000' : 'var(--color-text-secondary)',
                                    cursor: 'pointer',
                                    fontSize: '0.75rem',
                                    transition: 'all 0.2s',
                                    fontWeight: category === key ? 'bold' : 'normal'
                                }}
                            >
                                {key}
                            </button>
                        ))}
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                padding: '0.8rem 1.5rem',
                                borderRadius: '32px',
                                border: '1px solid var(--color-panel-border)',
                                background: 'transparent',
                                color: 'var(--color-text-secondary)',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                fontSize: '0.9rem'
                            }}
                        >
                            Discard
                        </button>
                        <button
                            type="submit"
                            disabled={!name.trim() || !category}
                            style={{
                                padding: '0.8rem 2rem',
                                borderRadius: '32px',
                                border: '1px solid var(--color-panel-border)',
                                background: (!name.trim() || !category) ? 'transparent' : 'var(--color-panel-bg)',
                                color: (!name.trim() || !category) ? 'var(--color-text-secondary)' : 'var(--color-glow-primary)',
                                cursor: (!name.trim() || !category) ? 'not-allowed' : 'pointer',
                                fontWeight: '500',
                                letterSpacing: '0.05em',
                                boxShadow: (!name.trim() || !category) ? 'none' : '0 4px 20px rgba(0,0,0,0.2)',
                                transition: 'all 0.2s',
                                opacity: (!name.trim() || !category) ? 0.5 : 1
                            }}
                        >
                            Manifest
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default AddHabitModal;
