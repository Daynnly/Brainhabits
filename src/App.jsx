import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './styles/theme.css';
import { useHabitData } from './hooks/useHabitData';
import { audio } from './components/Audio/SynthEngine';
import Dashboard from './components/Pages/Dashboard';
import HabitListPage from './components/Pages/HabitListPage';
import HabitPage from './components/Pages/HabitPage';
import TutorialOverlay from './components/UI/TutorialOverlay';

function App() {
    const { habits, completeHabit, debugAdvanceTime, addHabit, archiveHabit, simulatedDate, resetData, totalXP, levelUpEvent, clearLevelUp, currentStage, exportData, importData } = useHabitData();
    const [showDebug, setShowDebug] = useState(false);
    const [isMuted, setIsMuted] = useState(false);

    // Splash Screen Cleanup
    useEffect(() => {
        const splash = document.getElementById('splash');
        if (splash) {
            // Fade out
            splash.style.opacity = '0';
            setTimeout(() => {
                splash.remove();
            }, 600); // Wait for transition
        }

        // Ensure Audio Context is ready (optional, good for PWA)
        // audio.init(); // User interaction usually required, so passive init here is fine
    }, []);

    const toggleSound = () => {
        if (isMuted) {
            audio.resume();
        } else {
            audio.suspend();
        }
        setIsMuted(!isMuted);
    };

    return (
        <Router>
            <div className="app-container">
                <TutorialOverlay />
                <Routes>
                    <Route path="/" element={
                        <Dashboard
                            habits={habits}
                            onComplete={completeHabit}
                            onTimeTravel={debugAdvanceTime}
                            onAddHabit={addHabit}
                            simulatedDate={simulatedDate}
                            onReset={resetData}
                            totalXP={totalXP}
                            isMuted={isMuted}
                            toggleSound={toggleSound}
                            showDebug={showDebug}
                            setShowDebug={setShowDebug}
                            levelUpEvent={levelUpEvent}
                            onClearLevelUp={clearLevelUp}
                            currentStage={currentStage}
                            exportData={exportData}
                            importData={importData}
                        />
                    } />
                    <Route path="/list" element={<HabitListPage habits={habits} />} />
                    <Route path="/habit/:id" element={
                        <HabitPage
                            habits={habits}
                            completeHabit={completeHabit}
                            archiveHabit={archiveHabit}
                            simulatedDate={simulatedDate}
                        />
                    } />
                </Routes>
            </div>
        </Router>
    );
}

export default App;
