import { useState, useEffect } from 'react';
import { loadHabits, saveHabits, toggleHabitCompletion, calculateStrength, resetStorage } from '../logic/HabitEngine';
import { getEvolutionStage } from '../logic/HabitLevelSystem';

export const useHabitData = () => {
    const [habits, setHabits] = useState([]);
    const [simulatedDate, setSimulatedDate] = useState(new Date().setHours(0, 0, 0, 0));
    const [levelUpEvent, setLevelUpEvent] = useState(null); // { level: 10 }

    useEffect(() => {
        const loaded = loadHabits();
        // Recalculate decay based on current simulated date
        const updated = loaded.map(h => ({
            ...h,
            strength: calculateStrength(h, simulatedDate)
        }));
        setHabits(updated);
    }, [simulatedDate]); // Recalculate when time changes

    useEffect(() => {
        if (habits.length > 0) {
            saveHabits(habits);
        }
    }, [habits]);

    const completeHabit = (id) => {
        setHabits(prev => toggleHabitCompletion(prev, id, simulatedDate));
    };

    const debugAdvanceTime = (days) => {
        const newDate = new Date(simulatedDate);
        newDate.setDate(new Date(simulatedDate).getDate() + days);
        setSimulatedDate(newDate.getTime());
    };

    // --- Data Persistence (Import/Export) ---
    const exportData = () => {
        const data = {
            habits,
            simulatedDate: new Date(simulatedDate).toISOString(), // Convert timestamp to ISO string
            // totalXP and currentStage are derived, but can be included for convenience
            totalXP: habits.reduce((acc, habit) => acc + (habit.history ? habit.history.length : 0), 0),
            currentStage: getEvolutionStage(habits.reduce((acc, habit) => acc + (habit.history ? habit.history.length : 0), 0))
        };
        return JSON.stringify(data, null, 2);
    };

    const importData = (jsonString) => {
        try {
            const data = JSON.parse(jsonString);
            if (!data.habits || !Array.isArray(data.habits)) throw new Error("Invalid habit data: 'habits' array missing or malformed.");

            // Restore State
            setHabits(data.habits);
            // Ensure simulatedDate is a valid timestamp
            const importedSimulatedDate = data.simulatedDate ? new Date(data.simulatedDate).getTime() : new Date().setHours(0, 0, 0, 0);
            if (isNaN(importedSimulatedDate)) throw new Error("Invalid simulatedDate format.");
            setSimulatedDate(importedSimulatedDate);

            // Update localStorage directly for consistency with initial load
            localStorage.setItem('habits', JSON.stringify(data.habits));
            localStorage.setItem('simulatedDate', importedSimulatedDate.toString());
            // totalXP and currentStage are derived, so no need to set them directly here.
            // The useEffects will re-calculate them based on the new habits.

            return { success: true };
        } catch (e) {
            console.error("Import failed:", e);
            return { success: false, error: e.message };
        }
    };

    const addHabit = (name, category) => {
        const newHabit = {
            id: Date.now(),
            name,
            category,
            history: [],
            strength: 0.1
        };
        setHabits(prev => [...prev, newHabit]);
    };

    const archiveHabit = (id) => {
        setHabits(prev => prev.map(h =>
            h.id === id ? { ...h, archived: true } : h
        ));
    };

    const resetData = () => {
        const defaults = resetStorage();
        setHabits(defaults);
        setSimulatedDate(new Date().setHours(0, 0, 0, 0));
    };

    const totalXP = habits.reduce((acc, habit) => acc + (habit.history ? habit.history.length : 0), 0);

    // Level Check Effect
    const [prevXP, setPrevXP] = useState(0);
    const [currentStage, setCurrentStage] = useState(getEvolutionStage(0));

    useEffect(() => {
        // Initial load check
        const stage = getEvolutionStage(totalXP);
        setCurrentStage(stage);
    }, [totalXP]);

    useEffect(() => {
        if (totalXP > prevXP) {
            const newStage = getEvolutionStage(totalXP);
            const oldStage = getEvolutionStage(prevXP);

            if (newStage.id !== oldStage.id) {
                // Evolved!
                setLevelUpEvent(newStage);
            }
        }
        setPrevXP(totalXP);
    }, [totalXP]);

    const clearLevelUp = () => setLevelUpEvent(null);

    return { habits, completeHabit, debugAdvanceTime, addHabit, archiveHabit, simulatedDate, resetData, totalXP, levelUpEvent, clearLevelUp, currentStage };
};
