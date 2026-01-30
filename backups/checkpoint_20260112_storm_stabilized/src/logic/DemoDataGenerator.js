import { calculateStreak } from './HabitEngine';

export const generateDemoData = () => {
    const today = new Date();
    const oneYearAgo = new Date(today);
    oneYearAgo.setFullYear(today.getFullYear() - 1);

    // Helper to generate history based on duration (Stage)
    // Stage 1: < 1 Week (Newborn)
    // Stage 2: 1 Week - 1 Month (Protostar)
    // Stage 3: 1 Month - 2 Months (Star)
    // Stage 4: > 66 Days (Supernova/Fixed)
    const createHistory = (stage, difficulty = 'Medium') => {
        const history = [];
        let durationDays = 0;

        // Determine Duration based on Stage
        switch (stage) {
            case 1: durationDays = 3 + Math.floor(Math.random() * 4); break; // 3-6 days
            case 2: durationDays = 10 + Math.floor(Math.random() * 20); break; // 10-30 days
            case 3: durationDays = 35 + Math.floor(Math.random() * 20); break; // 35-55 days
            case 4: durationDays = 70 + Math.floor(Math.random() * 100); break; // 70-170 days
            default: durationDays = 5;
        }

        const startDate = new Date(today);
        startDate.setDate(today.getDate() - durationDays);

        let currentDate = new Date(startDate);
        const consistency = difficulty === 'Easy' ? 0.9 : (difficulty === 'Medium' ? 0.7 : 0.5);

        while (currentDate <= today) {
            if (Math.random() < consistency) {
                history.push(currentDate.toISOString().split('T')[0]);
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }

        // Ensure completion today for better visuals? 50% chance
        const isCompletedToday = Math.random() > 0.4;
        if (isCompletedToday && !history.includes(today.toISOString().split('T')[0])) {
            history.push(today.toISOString().split('T')[0]);
        }

        return { history, createdAt: startDate.toISOString(), isCompletedToday };
    };

    // 28 Habits (4 per Faculty)
    const templates = [
        // Cognition
        { name: "Deep Reading", category: "Mind", faculty: "cognition", stage: 4 },
        { name: "Meditation", category: "Mind", faculty: "cognition", stage: 3 },
        { name: "Chess Puzzle", category: "Mind", faculty: "cognition", stage: 2 },
        { name: "Learn Spanish", category: "Mind", faculty: "cognition", stage: 1 },

        // Emotion
        { name: "Gratitude Journal", category: "Mind", faculty: "emotion", stage: 4 },
        { name: "Mood Tracking", category: "Mind", faculty: "emotion", stage: 3 },
        { name: "Breathwork", category: "Mind", faculty: "emotion", stage: 2 },
        { name: "Positive Affirmation", category: "Mind", faculty: "emotion", stage: 1 },

        // Motivation
        { name: "Review Goals", category: "Goal", faculty: "motivation", stage: 4 },
        { name: "Visualize Success", category: "Goal", faculty: "motivation", stage: 3 },
        { name: "Morning Routine", category: "Goal", faculty: "motivation", stage: 2 },
        { name: "Ted Talk", category: "Goal", faculty: "motivation", stage: 1 },

        // Personality
        { name: "Skill Practice", category: "Goal", faculty: "personality", stage: 4 },
        { name: "Creative Writing", category: "Goal", faculty: "personality", stage: 3 },
        { name: "Public Speaking", category: "Goal", faculty: "personality", stage: 2 },
        { name: "Improv Class", category: "Goal", faculty: "personality", stage: 1 },

        // Sociality
        { name: "Call Parents", category: "Goal", faculty: "sociality", stage: 4 },
        { name: "Networking", category: "Goal", faculty: "sociality", stage: 3 },
        { name: "Kindness Act", category: "Goal", faculty: "sociality", stage: 2 },
        { name: "Team Lunch", category: "Goal", faculty: "sociality", stage: 1 },

        // Biology
        { name: "Running 5k", category: "Body", faculty: "biology", stage: 4 },
        { name: "Sleep 8h", category: "Body", faculty: "biology", stage: 3 },
        { name: "Drink Water", category: "Body", faculty: "biology", stage: 2 },
        { name: "Stretching", category: "Body", faculty: "biology", stage: 1 },

        // Metacognition
        { name: "Daily Plan", category: "Mind", faculty: "metacognition", stage: 4 },
        { name: "Weekly Review", category: "Mind", faculty: "metacognition", stage: 3 },
        { name: "Journaling", category: "Mind", faculty: "metacognition", stage: 2 },
        { name: "Time Tracking", category: "Mind", faculty: "metacognition", stage: 1 },
    ];

    return templates.map((t, index) => {
        const data = createHistory(t.stage);
        return {
            id: Date.now() + index,
            name: t.name,
            category: t.category,
            faculty: t.faculty, // Helper property for debug, though mapHabitToFaculty usage prevails
            completedToday: data.isCompletedToday,
            history: data.history,
            streak: calculateStreak(data.history),
            createdAt: data.createdAt
        };
    });
};
