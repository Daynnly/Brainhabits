export const FACULTIES = [
    { id: 'biology', label: 'Biology', color: '#ef4444', x: -350, y: -150 },      // Red (Back Left)
    { id: 'personality', label: 'Personality', color: '#f59e0b', x: 0, y: 350 },  // Amber (Bottom)
    { id: 'metacognition', label: 'Metacognition', color: '#a8a29e', x: 350, y: 200 }, // Silver (Front Bottom)
    { id: 'motivation', label: 'Motivation', color: '#f97316', x: 0, y: 50 },      // Orange (Center - slight offset)
    { id: 'sociality', label: 'Sociality', color: '#10b981', x: -300, y: 250 },   // Emerald (Back Bottom)
    { id: 'cognition', label: 'Cognition', color: '#00f0ff', x: 200, y: -250 },     // Cyan (Front Top)
    { id: 'emotion', label: 'Emotion', color: '#d946ef', x: 400, y: -50 }        // Fuchsia (Front Center)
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
    if (lowerCat === 'mind' || lowerCat === 'mental' || lowerCat === 'education' || lowerCat === 'learning') return 'cognition';
    if (lowerCat === 'body' || lowerCat === 'physical' || lowerCat === 'health' || lowerCat === 'exercise') return 'biology';
    if (lowerCat === 'goal' || lowerCat === 'career' || lowerCat === 'work' || lowerCat === 'finance') return 'motivation';
    if (lowerCat === 'social' || lowerCat === 'relationship' || lowerCat === 'family' || lowerCat === 'friends') return 'sociality';
    if (lowerCat === 'emotion' || lowerCat === 'mood' || lowerCat === 'wellness' || lowerCat === 'spirit') return 'emotion';
    if (lowerCat === 'self' || lowerCat === 'identity' || lowerCat === 'art' || lowerCat === 'creativity') return 'personality';
    if (lowerCat === 'thinking' || lowerCat === 'reflection' || lowerCat === 'planning' || lowerCat === 'journal') return 'metacognition';

    // 3. Robust Fallback: Distribute unmapped categories deterministically based on string hash
    // This prevents all "Misc" habits from clumping in one spot (e.g. Motivation center)
    const seedString = (habit.name || '') + lowerCat;
    let hash = 0;
    for (let i = 0; i < seedString.length; i++) {
        hash = ((hash << 5) - hash) + seedString.charCodeAt(i);
        hash |= 0;
    }
    const targetIndex = Math.abs(hash) % FACULTIES.length;
    return FACULTIES[targetIndex].id;
};
