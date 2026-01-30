import { calculateStreak } from './HabitEngine';

export const ACHIEVEMENTS = [
    {
        id: 'spark',
        name: 'The Spark',
        description: 'Completed your first habit.',
        icon: '✨',
        condition: (stats) => stats.totalCompletions >= 1,
        position: { x: 50, y: 50 },
        connections: ['binary_star', 'solar_system'] // The Hub
    },
    {
        id: 'binary_star',
        name: 'Binary Star',
        description: 'Maintained a 2-day streak.',
        icon: '🌟',
        condition: (stats) => stats.maxStreak >= 2,
        position: { x: 60, y: 40 },
        connections: ['trinity']
    },
    {
        id: 'trinity',
        name: 'Trinity',
        description: 'Maintained a 3-day streak.',
        icon: '🎯',
        condition: (stats) => stats.maxStreak >= 3,
        position: { x: 70, y: 35 },
        connections: ['galaxy']
    },
    {
        id: 'solar_system',
        name: 'Solar System',
        description: 'Cultivating 5 active habits.',
        icon: '🪐',
        condition: (stats) => stats.activeHabits >= 5,
        position: { x: 30, y: 60 },
        connections: ['neural_master']
    },
    {
        id: 'galaxy',
        name: 'Galaxy',
        description: 'Earned 1000 Total XP.',
        icon: '🌌',
        condition: (stats) => stats.totalXP >= 1000,
        position: { x: 80, y: 20 },
        connections: []
    },
    {
        id: 'neural_master',
        name: 'Neural Master',
        description: 'One habit reached 100% strength.',
        icon: '🧠',
        condition: (stats) => stats.maxStrength >= 1.0,
        position: { x: 50, y: 80 },
        connections: []
    }
];

export const checkAchievements = (currentStats, unlockedIds = []) => {
    const newUnlocks = [];
    ACHIEVEMENTS.forEach(ach => {
        if (!unlockedIds.includes(ach.id)) {
            if (ach.condition(currentStats)) {
                newUnlocks.push(ach.id);
            }
        }
    });
    return newUnlocks;
};

// Helper to aggregate stats from habits array
export const calculateStats = (habits, totalXP) => {
    const activeHabits = habits.filter(h => !h.archived);
    const totalCompletions = habits.reduce((sum, h) => sum + h.history.length, 0);

    let maxStreak = 0;
    habits.forEach(h => {
        // Use imported calculateStreak logic
        const streak = calculateStreak(h.history);
        if (streak > maxStreak) maxStreak = streak;
    });

    const maxStrength = Math.max(...habits.map(h => h.strength || 0), 0);

    return {
        activeHabits: activeHabits.length,
        totalCompletions,
        totalXP,
        maxStreak,
        maxStrength
    };
};
