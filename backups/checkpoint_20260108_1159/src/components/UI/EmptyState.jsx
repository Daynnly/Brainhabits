import React from 'react';
import { motion } from 'framer-motion';

const EmptyState = () => {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                pointerEvents: 'none',
                zIndex: 5
            }}
        >
            <div style={{
                textAlign: 'center',
                maxWidth: '80%',
                color: 'var(--color-text-secondary)'
            }}>
                <motion.h2
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    style={{
                        fontSize: '1.5rem',
                        fontWeight: '200',
                        color: 'var(--color-text-primary)',
                        marginBottom: '1rem',
                        fontFamily: '"Outfit", sans-serif'
                    }}
                >
                    The void awaits your intention.
                </motion.h2>
                <motion.p
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 1 }}
                    style={{ fontSize: '1rem', lineHeight: '1.6' }}
                >
                    Create a habit to spark your first neuron.
                </motion.p>

                {/* Arrow pointing down */}
                <motion.div
                    initial={{ opacity: 0, y: 0 }}
                    animate={{ opacity: 0.5, y: [0, 10, 0] }}
                    transition={{ delay: 2, duration: 2, repeat: Infinity }}
                    style={{ marginTop: '3rem', fontSize: '2rem' }}
                >
                    ↓
                </motion.div>
            </div>
        </motion.div>
    );
};

export default EmptyState;
