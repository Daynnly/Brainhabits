import React from 'react';

const ContributionHeatmap = ({ habit, simulatedDate }) => {
    // Generate dates for the last 16 weeks, aligned to the week grid (Sun-Sat)
    const weeksToShow = 16;
    const cellSize = 12;
    const today = new Date(simulatedDate);

    // Find the end of the current week (Saturday)
    const endOfWeek = new Date(today);
    endOfWeek.setDate(today.getDate() + (6 - today.getDay()));

    const totalDays = weeksToShow * 7;
    const dates = [];

    // Generate dates from (End - totalDays + 1) to End
    for (let i = 0; i < totalDays; i++) {
        const d = new Date(endOfWeek);
        d.setDate(d.getDate() - ((totalDays - 1) - i));
        dates.push(d);
    }

    // Now group by columns (weeks)
    const weeks = [];
    let currentWeek = [];

    dates.forEach(d => {
        currentWeek.push(d);
        if (currentWeek.length === 7) {
            weeks.push(currentWeek);
            currentWeek = [];
        }
    });

    // Handle history check
    const isCompleted = (date) => {
        const t = date.setHours(0, 0, 0, 0);
        return habit.history.some(h => new Date(h).setHours(0, 0, 0, 0) === t);
    };

    return (
        <div style={{
            display: 'flex',
            gap: '4px',
            padding: '24px',
            background: 'var(--color-panel-bg)',
            borderRadius: '24px',
            border: '1px solid var(--color-panel-border)',
            backdropFilter: 'blur(20px)',
            width: 'fit-content',
            maxWidth: '100%',
            overflowX: 'auto',
            margin: '0 auto'
        }}>
            {weeks.map((week, wIndex) => (
                <div key={wIndex} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {week.map((day, dIndex) => {
                        const active = isCompleted(day);
                        return (
                            <div
                                key={dIndex}
                                title={day.toLocaleDateString()}
                                style={{
                                    width: `${cellSize}px`,
                                    height: `${cellSize}px`,
                                    borderRadius: '3px',
                                    background: active ? 'var(--color-glow-primary)' : 'rgba(255,255,255,0.05)',
                                    boxShadow: active ? '0 0 8px var(--color-glow-primary)' : 'none',
                                    transition: 'all 0.3s ease'
                                }}
                            />
                        );
                    })}
                </div>
            ))}
        </div>
    );
};

export default ContributionHeatmap;
