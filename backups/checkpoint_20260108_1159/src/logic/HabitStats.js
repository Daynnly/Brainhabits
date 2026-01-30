/**
 * HabitStats.js
 * Helper functions to aggregate habit data for dashboard visualization.
 */

/**
 * Calculates Today's Focus (Completion Rate).
 * @param {Array} habits - List of habit objects
 * @param {number} simulatedDate - Current simulated timestamp
 * @returns {Object} { completed, total, percentage }
 */
export const getDailyFocus = (habits, simulatedDate) => {
    const today = new Date(simulatedDate).setHours(0, 0, 0, 0);
    const activeHabits = habits.filter(h => !h.archived); // Assuming we might have archived later, or just all
    const total = activeHabits.length;

    if (total === 0) return { completed: 0, total: 0, percentage: 0 };

    const completed = activeHabits.filter(h => {
        // Check if history contains today
        return h.history.some(timestamp => {
            return new Date(timestamp).setHours(0, 0, 0, 0) === today;
        });
    }).length;

    return {
        completed,
        total,
        percentage: Math.round((completed / total) * 100)
    };
};

/**
 * Calculates Weekly Momentum (Last 7 Days Trend).
 * @param {Array} habits 
 * @param {number} simulatedDate 
 * @returns {Array} Array of 7 objects { dateLabel, count, intensity }
 */
export const getWeeklyTrend = (habits, simulatedDate) => {
    const days = [];
    const today = new Date(simulatedDate);

    // Iterate last 7 days (including today)
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dayStart = d.setHours(0, 0, 0, 0);

        let count = 0;
        habits.forEach(h => {
            if (h.history.some(t => new Date(t).setHours(0, 0, 0, 0) === dayStart)) {
                count++;
            }
        });

        days.push({
            day: d.toLocaleDateString('en-US', { weekday: 'narrow' }), // M, T, W...
            count: count,
            intensity: count / Math.max(1, habits.length) // 0 to 1 for opacity
        });
    }

    return days;
};
