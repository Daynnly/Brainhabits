/**
 * HabitLevelSystem.js
 * Defines the evolutionary stages of the mindscape based on XP.
 */

export const EVOLUTION_STAGES = [
    {
        id: 'proto',
        name: 'Proto-Consciousness',
        minXP: 0,
        color: '#64748b', // Slate
        secondaryColor: '#475569',
        particleCount: 20,
        description: "A flicker in the void. Basic connections are forming."
    },
    {
        id: 'reptilian',
        name: 'Reptilian Core',
        minXP: 10,
        color: '#F59E0B', // Amber/Orange
        secondaryColor: '#B45309',
        particleCount: 50,
        description: "Survival instincts active. The drive to persist is born."
    },
    {
        id: 'limbic',
        name: 'Limbic System',
        minXP: 50,
        color: '#10B981', // Emerald/Green (Current default)
        secondaryColor: '#059669',
        particleCount: 100,
        description: "Emotional resonance. Habits are becoming part of your identity."
    },
    {
        id: 'neocortex',
        name: 'Neocortex',
        minXP: 100,
        color: '#8B5CF6', // Violet
        secondaryColor: '#6D28D9',
        particleCount: 150,
        description: "Higher thought. You are the architect of your own mind."
    },
    {
        id: 'transcendent',
        name: 'Transcendent Mind',
        minXP: 250,
        color: '#00E599', // Electric Mint (The Peak)
        secondaryColor: '#06B6D4', // Cyan
        particleCount: 200,
        description: "Pure flow state. Action and intention are one."
    }
];

export const getEvolutionStage = (xp) => {
    // Find the highest stage that meets the XP requirements
    // Iterate backwards
    for (let i = EVOLUTION_STAGES.length - 1; i >= 0; i--) {
        if (xp >= EVOLUTION_STAGES[i].minXP) {
            return EVOLUTION_STAGES[i];
        }
    }
    return EVOLUTION_STAGES[0];
};

export const getNextStage = (xp) => {
    for (let i = 0; i < EVOLUTION_STAGES.length; i++) {
        if (xp < EVOLUTION_STAGES[i].minXP) {
            return EVOLUTION_STAGES[i];
        }
    }
    return null; // Max level
};
