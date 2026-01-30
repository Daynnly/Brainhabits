import React from 'react';
import { getDailyFocus, getWeeklyTrend } from '../../logic/HabitStats';

const DashboardWidgets = ({ habits, simulatedDate }) => {
    const daily = getDailyFocus(habits, simulatedDate);
    const weekly = getWeeklyTrend(habits, simulatedDate);

    // Circular Progress Params
    const radius = 24;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (daily.percentage / 100) * circumference;

    return (
        <div style={{
            position: 'absolute',
            top: '80px',
            right: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            zIndex: 10,
            pointerEvents: 'none' // Click through to canvas
        }}>
            {/* Daily Focus Widget */}
            <div style={{
                background: 'var(--color-panel-bg)',
                border: '1px solid var(--color-panel-border)',
                borderRadius: '24px',
                padding: '16px',
                backdropFilter: 'blur(20px)',
                width: '140px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                boxShadow: 'var(--shadow-soft)'
            }}>
                {/* SVG Ring */}
                <div style={{ position: 'relative', width: '56px', height: '56px' }}>
                    <svg width="56" height="56" style={{ transform: 'rotate(-90deg)' }}>
                        <circle
                            cx="28" cy="28" r={radius}
                            fill="transparent"
                            stroke="rgba(255,255,255,0.1)"
                            strokeWidth="4"
                        />
                        <circle
                            cx="28" cy="28" r={radius}
                            fill="transparent"
                            stroke="var(--color-glow-primary)"
                            strokeWidth="4"
                            strokeDasharray={circumference}
                            strokeDashoffset={offset}
                            strokeLinecap="round"
                            style={{ transition: 'stroke-dashoffset 0.5s ease-out' }}
                        />
                    </svg>
                    <div style={{
                        position: 'absolute',
                        top: 0, left: 0, width: '100%', height: '100%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.9rem', fontWeight: '600', color: 'var(--color-text-primary)'
                    }}>
                        {daily.percentage}%
                    </div>
                </div>

                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Daily</div>
                    <div style={{ fontSize: '1rem', fontWeight: '400', color: 'var(--color-text-primary)' }}>Focus</div>
                </div>
            </div>

            {/* Weekly Momentum Widget */}
            <div style={{
                background: 'var(--color-panel-bg)',
                border: '1px solid var(--color-panel-border)',
                borderRadius: '24px',
                padding: '16px',
                backdropFilter: 'blur(20px)',
                width: '140px',
                boxShadow: 'var(--shadow-soft)'
            }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Momentum</div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '40px' }}>
                    {weekly.map((day, i) => (
                        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                            <div style={{
                                width: '6px',
                                height: `${Math.max(4, day.intensity * 32)}px`,
                                background: day.intensity > 0 ? 'var(--color-glow-primary)' : 'rgba(255,255,255,0.1)',
                                borderRadius: '3px',
                                transition: 'height 0.3s ease',
                                boxShadow: day.intensity > 0 ? '0 0 8px var(--color-glow-primary)' : 'none'
                            }} />
                            <div style={{ fontSize: '0.6rem', color: 'var(--color-text-secondary)' }}>{day.day}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DashboardWidgets;
