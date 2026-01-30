export const FACULTIES = [
    { id: 'biology', label: 'Biology', color: '#ef4444', x: -230, y: -100 },      // Red
    { id: 'personality', label: 'Personality', color: '#f59e0b', x: 0, y: 280 },  // Amber
    { id: 'metacognition', label: 'Metacognition', color: '#a8a29e', x: 230, y: 150 }, // Silver
    { id: 'motivation', label: 'Motivation', color: '#f97316', x: 0, y: 0 },      // Orange (Center)
    { id: 'sociality', label: 'Sociality', color: '#10b981', x: -230, y: 150 },   // Emerald
    { id: 'cognition', label: 'Cognition', color: '#00f0ff', x: 0, y: -250 },     // Cyan
    { id: 'emotion', label: 'Emotion', color: '#d946ef', x: 230, y: -100 }        // Fuchsia
];

export const mapHabitToFaculty = (habit) => {
    const lowerCat = (habit.category || '').toLowerCase();

    // Explicit Mapping logic 
    if (habit.faculty) return habit.faculty.toLowerCase();

    // 1. Check if category is ALREADY a valid faculty ID
    if (FACULTIES.some(f => f.id === lowerCat)) {
        return lowerCat;
    }

    // 2. Mapping based on Keywords (Aliases)
    if (lowerCat === 'mind' || lowerCat === 'mental') return 'cognition';
    if (lowerCat === 'body' || lowerCat === 'physical') return 'biology';
    if (lowerCat === 'goal' || lowerCat === 'career') return 'motivation';
    if (lowerCat === 'social' || lowerCat === 'relationship') return 'sociality';
    if (lowerCat === 'emotion' || lowerCat === 'mood') return 'emotion';
    if (lowerCat === 'self' || lowerCat === 'identity') return 'personality';
    if (lowerCat === 'thinking' || lowerCat === 'reflection') return 'metacognition';

    // Default fallback
    return 'motivation';
};
