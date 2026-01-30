import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const HabitNode = ({ habit, onToggle }) => {
    // Convert percentage coordinates to vh/vw for simplicity in this demo, 
    // or just use absolute positioning styling.
    const style = {
        position: 'absolute',
        left: `${habit.x}%`,
        top: `${habit.y}%`,
        transform: 'translate(-50%, -50%)',
        zIndex: 20
    }

    return (
        <motion.div
            style={style}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        >
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <motion.button
                    onClick={onToggle}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        background: habit.completed
                            ? 'radial-gradient(circle at 30% 30%, #00f3ff, #0066ff)'
                            : 'rgba(20, 20, 30, 0.8)',
                        border: `2px solid ${habit.completed ? '#00f3ff' : '#444'}`,
                        boxShadow: habit.completed
                            ? '0 0 30px #00f3ff, inset 0 0 20px #00f3ff'
                            : '0 0 10px rgba(0,0,0,0.5)',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        outline: 'none',
                        color: 'white',
                        fontWeight: 'bold',
                        transition: 'all 0.3s ease'
                    }}
                >
                    <div style={{ fontSize: '1.5rem' }}>
                        {habit.completed ? '⚡' : ''}
                    </div>
                </motion.button>

                {/* Synapse/Halo Effect */}
                {habit.completed && (
                    <motion.div
                        initial={{ scale: 1, opacity: 0.8 }}
                        animate={{ scale: 2, opacity: 0 }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        style={{
                            position: 'absolute',
                            top: 0, left: 0, right: 0, bottom: 0,
                            borderRadius: '50%',
                            border: '2px solid #00f3ff',
                            pointerEvents: 'none'
                        }}
                    />
                )}

                <motion.div
                    style={{
                        marginTop: '12px',
                        background: 'rgba(0,0,0,0.6)',
                        padding: '4px 12px',
                        borderRadius: '12px',
                        backdropFilter: 'blur(4px)',
                        border: '1px solid #333'
                    }}
                >
                    <span style={{ fontSize: '0.9rem', color: habit.completed ? '#00f3ff' : '#ccc' }}>
                        {habit.label}
                    </span>
                    <div style={{ fontSize: '0.75rem', color: '#666', textAlign: 'center' }}>
                        Streak: {habit.streak}
                    </div>
                </motion.div>
            </div>
        </motion.div>
    )
}

export default HabitNode
