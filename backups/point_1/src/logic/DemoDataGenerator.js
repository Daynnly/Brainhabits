import { calculateStreak } from './HabitEngine';

export const generateDemoData = () => {
    const today = new Date();
    const oneYearAgo = new Date(today);
    oneYearAgo.setFullYear(today.getFullYear() - 1);

    const categories = ['Mind', 'Body', 'Goal'];
    const faculties = ['cognition', 'emotion', 'motivation', 'personality', 'sociality', 'biology', 'metacognition'];

    // 30 Habits aligned with Faculties for a full Neural Network
    const demoHabits = [
        // Cognition (Mind)
        { name: "Deep Reading", category: "Mind", faculty: "cognition", difficulty: "Hard" },
        { name: "Meditation", category: "Mind", faculty: "cognition", difficulty: "Medium" },
        { name: "Learn Spanish", category: "Mind", faculty: "cognition", difficulty: "Medium" },
        { name: "Chess Puzzle", category: "Mind", faculty: "cognition", difficulty: "Easy" },

        // Emotion (Mind)
        { name: "Gratitude Journal", category: "Mind", faculty: "emotion", difficulty: "Easy" },
        { name: "Mood Tracking", category: "Mind", faculty: "emotion", difficulty: "Easy" },
        { name: "Breathwork", category: "Mind", faculty: "emotion", difficulty: "Medium" },

        // Motivation (Goal)
        { name: "Review Goals", category: "Goal", faculty: "motivation", difficulty: "Medium" },
        { name: "Visualize Success", category: "Goal", faculty: "motivation", difficulty: "Easy" },
        { name: "Morning Routine", category: "Goal", faculty: "motivation", difficulty: "Medium" },

        // Personality (Goal)
        { name: "Affirmations", category: "Goal", faculty: "personality", difficulty: "Easy" },
        { name: "Skill Practice", category: "Goal", faculty: "personality", difficulty: "Hard" },
        { name: "Creative Writing", category: "Goal", faculty: "personality", difficulty: "Hard" },

        // Sociality (Goal)
        { name: "Call Parents", category: "Goal", faculty: "sociality", difficulty: "Medium" },
        { name: "Networking", category: "Goal", faculty: "sociality", difficulty: "Hard" },
        { name: "Kindness Act", category: "Goal", faculty: "sociality", difficulty: "Easy" },

        // Biology (Body)
        { name: "Running 5k", category: "Body", faculty: "biology", difficulty: "Hard" },
        { name: "Drink Water", category: "Body", faculty: "biology", difficulty: "Easy" },
        { name: "Sleep 8h", category: "Body", faculty: "biology", difficulty: "Medium" },
        { name: "Stretching", category: "Body", faculty: "biology", difficulty: "Easy" },
        { name: "No Sugar", category: "Body", faculty: "biology", difficulty: "Hard" },

        // Metacognition (Mind)
        { name: "Daily Plan", category: "Mind", faculty: "metacognition", difficulty: "Medium" },
        { name: "Weekly Review", category: "Mind", faculty: "metacognition", difficulty: "Hard" },
        { name: "Journaling", category: "Mind", faculty: "metacognition", difficulty: "Medium" },
    ];

    return demoHabits.map((h, index) => {
        // Generate Realistic History
        const history = [];
        let currentDate = new Date(oneYearAgo);

        // Random consistency based on difficulty (Easy: 80%, Hard: 50%)
        const consistency = h.difficulty === 'Easy' ? 0.8 : (h.difficulty === 'Medium' ? 0.6 : 0.4);

        while (currentDate <= today) {
            if (Math.random() < consistency) {
                history.push(currentDate.toISOString().split('T')[0]);
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }

        // Ensure completion today for some visual activity
        const isCompletedToday = Math.random() > 0.3;
        if (isCompletedToday && !history.includes(today.toISOString().split('T')[0])) {
            history.push(today.toISOString().split('T')[0]);
        }

        return {
            id: Date.now() + index,
            name: h.name,
            category: h.category,
            completedToday: isCompletedToday,
            history: history,
            streak: calculateStreak(history),
            createdAt: oneYearAgo.toISOString()
        };
    });
};
