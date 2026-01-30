import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const steps = [
    {
        title: "Welcome to Mindscape",
        content: "Visualize your mind as a living universe. Your intentions are the stars that guide you."
    },
    {
        title: "The Core",
        content: "The center represents your inner self. It grows in brilliance as you manifest your intentions."
    },
    {
        title: "Nourishing Pathways",
        content: "Click a glowing orb to nourish a habit for the day. Consistency creates brighter, stronger beams of light."
    },
    {
        title: "The 3-Day Fade",
        content: "Note: If you neglect a pathway for 3 days, its connection fades back into the void. Stay mindful."
    }
];

const TutorialOverlay = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        const seen = localStorage.getItem('tutorial_seen');
        if (!seen) {
            setIsVisible(true);
        }
    }, []);

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            handleClose();
        }
    };

    const handleClose = () => {
        setIsVisible(false);
        localStorage.setItem('tutorial_seen', 'true');
    };

    return (
        <AnimatePresence>
            {isVisible && (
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
                        background: 'rgba(47, 62, 46, 0.8)', // Matching --color-bg-deep with opacity
                        zIndex: 2000,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backdropFilter: 'blur(10px)'
                    }}
                >
                    <motion.div
                        key={currentStep}
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: -20 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                            background: 'var(--color-bg-deep)',
                            padding: '3rem',
                            borderRadius: '32px',
                            border: '1px solid var(--color-panel-border)',
                            maxWidth: '450px',
                            textAlign: 'center',
                            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                            position: 'relative',
                            overflow: 'hidden'
                        }}
                    >
                        {/* Decorative Glow */}
                        <div style={{
                            position: 'absolute',
                            top: '-50%',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: '300px',
                            height: '300px',
                            background: 'radial-gradient(circle, var(--color-glow-secondary) 0%, transparent 70%)',
                            opacity: 0.1,
                            pointerEvents: 'none',
                            filter: 'blur(40px)'
                        }} />

                        <h2 style={{
                            marginTop: 0,
                            color: 'var(--color-text-primary)',
                            fontFamily: 'Outfit, sans-serif',
                            fontWeight: 200,
                            fontSize: '2rem',
                            letterSpacing: '0.05em',
                            marginBottom: '1rem'
                        }}>
                            {steps[currentStep].title}
                        </h2>
                        <p style={{
                            color: 'var(--color-text-secondary)',
                            lineHeight: '1.8',
                            fontSize: '1.05rem',
                            marginBottom: '3rem',
                            fontWeight: 300
                        }}>
                            {steps[currentStep].content}
                        </p>

                        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', position: 'relative', zIndex: 10 }}>
                            <button
                                onClick={handleNext}
                                style={{
                                    padding: '1rem 3rem',
                                    background: 'var(--color-panel-bg)',
                                    border: '1px solid var(--color-panel-border)',
                                    borderRadius: '99px',
                                    color: 'var(--color-glow-primary)',
                                    fontWeight: '500',
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    backdropFilter: 'blur(10px)',
                                    transition: 'all 0.3s ease',
                                    letterSpacing: '0.05em',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'scale(1.05)';
                                    e.currentTarget.style.borderColor = 'var(--color-glow-secondary)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'scale(1)';
                                    e.currentTarget.style.borderColor = 'var(--color-panel-border)';
                                }}
                            >
                                {currentStep === steps.length - 1 ? "Begin Journey" : "Next"}
                            </button>

                            {currentStep < steps.length - 1 && (
                                <button
                                    onClick={handleClose}
                                    style={{
                                        padding: '1rem',
                                        background: 'transparent',
                                        border: 'none',
                                        color: 'var(--color-text-secondary)',
                                        cursor: 'pointer',
                                        fontWeight: 300,
                                        fontSize: '0.9rem'
                                    }}
                                >
                                    Skip
                                </button>
                            )}
                        </div>

                        <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'center', gap: '8px' }}>
                            {steps.map((_, i) => (
                                <div
                                    key={i}
                                    style={{
                                        width: '6px',
                                        height: '6px',
                                        borderRadius: '50%',
                                        background: i === currentStep ? 'var(--color-glow-primary)' : 'rgba(255,255,255,0.1)',
                                        transition: 'all 0.3s',
                                        transform: i === currentStep ? 'scale(1.5)' : 'scale(1)'
                                    }}
                                />
                            ))}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
export default TutorialOverlay;
