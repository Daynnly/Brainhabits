import React from 'react';
import { motion } from 'framer-motion';

const PageTransition = ({ children }) => {
    React.useEffect(() => {
        // Play swoosh on mount
        import('../Audio/SynthEngine').then(module => {
            module.audio.playNav();
        });
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98, filter: 'blur(5px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 1.02, filter: 'blur(5px)' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} // Cubic bezier for organic feel
            style={{ width: '100%', height: '100%' }}
        >
            {children}
        </motion.div>
    );
};

export default PageTransition;
