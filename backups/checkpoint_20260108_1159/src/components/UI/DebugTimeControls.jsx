import React from 'react';

const DebugTimeControls = ({ simulatedDate, onAdvanceTime, onReset }) => {
    const formattedDate = new Date(simulatedDate).toDateString();

    return (
        <div style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            background: 'rgba(5, 17, 9, 0.4)',
            padding: '1.5rem',
            borderRadius: '24px',
            border: '1px solid var(--color-panel-border)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
            color: 'var(--color-text-primary)',
            zIndex: 1000,
            fontSize: '0.8rem',
            backdropFilter: 'blur(20px)',
            maxWidth: '300px'
        }}>
            <h4 style={{ margin: '0 0 10px 0', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 300 }}>Time Travel</h4>
            <div style={{ marginBottom: '15px', color: 'var(--color-glow-secondary)', fontSize: '0.9rem' }}>
                {formattedDate}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
                <button
                    onClick={() => onAdvanceTime(1)}
                    style={{
                        padding: '8px 16px',
                        background: 'var(--color-panel-bg)',
                        border: '1px solid var(--color-panel-border)',
                        borderRadius: '12px',
                        color: 'var(--color-text-primary)',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                >
                    +1 Day
                </button>
                <button
                    onClick={() => onAdvanceTime(3)}
                    style={{
                        padding: '8px 16px',
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        borderRadius: '12px',
                        color: '#fca5a5',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                >
                    +3 Days
                </button>
            </div>

            <div style={{ marginTop: '15px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                <button
                    onClick={() => {
                        if (confirm("Are you sure? This will wipe all progress.")) onReset();
                    }}
                    style={{
                        width: '100%',
                        padding: '8px 12px',
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--color-text-secondary)',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.75rem',
                        letterSpacing: '0.05em'
                    }}
                >
                    Reset Universe
                </button>
            </div>
        </div>
    );
};

export default DebugTimeControls;
