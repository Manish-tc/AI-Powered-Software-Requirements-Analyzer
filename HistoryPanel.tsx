import React from 'react';
import { Generation } from './types';
import { ARTIFACT_OPTIONS } from './constants';

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
);


interface HistoryPanelProps {
    generations: Generation[];
    onLoad: (generation: Generation) => void;
    onDelete: (id: number) => void;
    isOpen: boolean;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ generations, onLoad, onDelete, isOpen }) => {
    const getArtifactLabel = (type: string) => {
        return ARTIFACT_OPTIONS.find(opt => opt.id === type)?.label || 'Unknown Artifact';
    };

    return (
        <div className={`history-panel ${isOpen ? 'open' : ''}`}>
            <h3>Generation History</h3>
            <div className="history-list">
                {generations.length === 0 ? (
                    <p style={{ padding: '1rem', fontSize: '0.9rem', color: '#aab7cf', textAlign: 'center' }}>No history yet. Generated artifacts will appear here.</p>
                ) : (
                    <ul>
                        {generations.map((gen) => (
                            <li key={gen.id}>
                                <div className="history-item-content" onClick={() => onLoad(gen)}>
                                    <p>{getArtifactLabel(gen.artifactType)}</p>
                                    <p>{new Date(gen.timestamp).toLocaleString()}</p>
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (window.confirm('Are you sure you want to delete this history item?')) {
                                          onDelete(gen.id);
                                        }
                                    }}
                                    className="history-item-delete-btn"
                                    aria-label="Delete history item"
                                >
                                    <TrashIcon />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default HistoryPanel;
