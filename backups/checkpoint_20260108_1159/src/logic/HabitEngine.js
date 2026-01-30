/**
 * HabitEngine.js
 * Core logic for calculating habit strength and decay.
 */

const STORAGE_KEY = 'neural_habit_data';

export const loadHabits = () => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : cleanSlate();
};

export const saveHabits = (habits) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
};

export const resetStorage = () => {
    localStorage.removeItem(STORAGE_KEY);
    return cleanSlate();
};

const cleanSlate = () => [
    { id: 1, name: 'Meditation', history: [], strength: 0.1 },
    { id: 2, name: 'Reading', history: [], strength: 0.1 },
    { id: 3, name: 'Exercise', history: [], strength: 0.1 },
    { id: 4, name: 'Coding', history: [], strength: 0.1 },
    { id: 5, name: 'Water', history: [], strength: 0.1 },
];


/**
 * Calculates the current strength of a habit based on its history.
 * @param {Object} habit 
 * @param {number} referenceDate - The simulated "today" timestamp
 * @returns {number} New strength (0.0 to 1.0)
 */
export const calculateStrength = (habit, referenceDate = Date.now()) => {
    const today = new Date(referenceDate).setHours(0, 0, 0, 0);
    // If no history, return current strength (or handle initial state)
    if (!habit.history || habit.history.length === 0) return habit.strength;

    const lastLog = habit.history[habit.history.length - 1]; // Assume history is sorted

    // If last log is in the future (Time Travel Paradox), just return current strength
    if (lastLog > today) return habit.strength;

    const daysSinceLastLog = (today - lastLog) / (1000 * 60 * 60 * 24);

    let strength = habit.strength;

    // Decay Logic
    // If done today (0) or yesterday (1), no decay.
    if (daysSinceLastLog <= 1) {
        // No decay
    } else if (daysSinceLastLog > 1 && daysSinceLastLog <= 2) {
        // Missed 1 day (e.g. did it 2 days ago)
        strength *= 0.95;
    } else if (daysSinceLastLog > 2 && daysSinceLastLog <= 3) {
        // Missed 2 days (Warning)
        strength *= 0.80;
    } else if (daysSinceLastLog > 3) {
        // Missed 3+ days (Collapse)
        strength = 0;
    }

    return Math.max(0, Math.min(1, strength));
};

export const toggleHabitCompletion = (habits, id, referenceDate = Date.now()) => {
    return habits.map(h => {
        if (h.id === id) {
            const today = new Date(referenceDate).setHours(0, 0, 0, 0);
            const history = [...h.history]; // copy

            // Check if already done today
            if (!history.includes(today)) {
                // Insert in order
                history.push(today);
                history.sort((a, b) => a - b);

                let newStrength = h.strength + 0.1; // +10% growth
                return { ...h, history, strength: Math.min(1, newStrength) };
            }
        }
        return h;
    });
};

export const calculateStreak = (history, referenceDate = Date.now()) => {
    const historySet = new Set(history.map(h => new Date(h).setHours(0, 0, 0, 0)));
    const today = new Date(referenceDate).setHours(0, 0, 0, 0);

    let currentStreak = 0;
    let d = today;

    // Check today or yesterday to start streak
    if (!historySet.has(today)) {
        d -= 86400000; // Check yesterday
    }

    // Iterate backwards
    while (historySet.has(d)) {
        currentStreak++;
        d -= 86400000;
    }

    return currentStreak;
};
