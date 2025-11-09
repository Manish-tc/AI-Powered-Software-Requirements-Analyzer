import React, { useState, useEffect } from 'react';

// --- SVG Icons ---
const JiraIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" style={{ height: '1.2rem', width: '1.2rem' }}>
        <path d="M12.232 2.334a1.033 1.033 0 00-1.023.003L.477 11.439a1.042 1.042 0 000 1.834l7.98 6.388a1.03 1.03 0 001.022.003l10.732-9.105a1.042 1.042 0 000-1.834L12.232 2.334zM3.24 12.33l8.038-6.818 4.757 4.035-8.04 6.818-4.755-4.035zm13.016-.017l-4.752-4.03L16.26 12.3l-4.756 4.03 4.752-4.017z" />
    </svg>
);

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ height: '1.5rem', width: '1.5rem' }}><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
);


interface JiraExportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onExport: (config: { instanceUrl: string; projectKey: string; issueType: string, email: string; apiToken: string; }) => Promise<void>;
    exportStatus: 'idle' | 'exporting' | 'success' | 'error';
    errorMessage: string | null;
    successCount: number;
}

const JIRA_CONFIG_KEY = 'jiraConfig';

const JiraExportModal: React.FC<JiraExportModalProps> = ({
    isOpen,
    onClose,
    onExport,
    exportStatus,
    errorMessage,
    successCount
}) => {
    const [instanceUrl, setInstanceUrl] = useState('');
    const [projectKey, setProjectKey] = useState('');
    const [issueType, setIssueType] = useState('Story');
    const [email, setEmail] = useState('');
    const [apiToken, setApiToken] = useState('');

    useEffect(() => {
        if (isOpen) {
            try {
                const savedConfig = localStorage.getItem(JIRA_CONFIG_KEY);
                if (savedConfig) {
                    const { instanceUrl, projectKey, issueType, email } = JSON.parse(savedConfig);
                    setInstanceUrl(instanceUrl || '');
                    setProjectKey(projectKey || '');
                    setIssueType(issueType || 'Story');
                    setEmail(email || '');
                }
            } catch (error) {
                console.error("Failed to parse Jira config from localStorage", error);
            }
        }
    }, [isOpen]);

    const handleExport = () => {
        const configToSave = { instanceUrl, projectKey, issueType, email };
        localStorage.setItem(JIRA_CONFIG_KEY, JSON.stringify(configToSave));
        onExport({ ...configToSave, apiToken });
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: 0 }}>
                        <JiraIcon /> Export to Jira
                    </h2>
                    <button onClick={onClose} className="modal-close-btn">
                        <CloseIcon />
                    </button>
                </div>

                {exportStatus === 'success' ? (
                     <div style={{ textAlign: 'center' }}>
                        <p style={{ color: '#00ffa3', fontSize: '1.2rem', marginBottom: '1.5rem' }}>Successfully exported {successCount} user stories!</p>
                        <button onClick={onClose} style={{ width: '100%', margin: 0 }}>
                            Close
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div className="form-group">
                            <label htmlFor="jira-instance">Jira Instance URL</label>
                            <input type="text" id="jira-instance" value={instanceUrl} onChange={(e) => setInstanceUrl(e.target.value)} placeholder="your-company.atlassian.net" />
                        </div>
                        <div className="form-group">
                            <label htmlFor="jira-email">Your Jira Email</label>
                            <input type="email" id="jira-email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                        </div>
                         <div className="form-group">
                            <label htmlFor="jira-token">Jira API Token</label>
                            <input type="password" id="jira-token" value={apiToken} onChange={(e) => setApiToken(e.target.value)} placeholder="Enter your API token" />
                             <p style={{ fontSize: '0.75rem', color: '#aab7cf', marginTop: '0.25rem', textAlign: 'left' }}>
                                API tokens are not saved. <a href="https://support.atlassian.com/atlassian-account/docs/manage-api-tokens-for-your-atlassian-account/" target="_blank" rel="noopener noreferrer" style={{ color: '#40c9ff', textDecoration: 'none' }}>How to create one?</a>
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <div className="form-group" style={{ width: '50%' }}>
                                <label htmlFor="jira-project">Project Key</label>
                                <input type="text" id="jira-project" value={projectKey} onChange={(e) => setProjectKey(e.target.value)} placeholder="PROJ" />
                            </div>
                            <div className="form-group" style={{ width: '50%' }}>
                                <label htmlFor="jira-issue-type">Issue Type</label>
                                <input type="text" id="jira-issue-type" value={issueType} onChange={(e) => setIssueType(e.target.value)} placeholder="Story" />
                            </div>
                        </div>

                        {exportStatus === 'error' && (
                             <div style={{ color: '#ff4d4d', background: 'rgba(255, 77, 77, 0.1)', border: '1px solid rgba(255, 77, 77, 0.2)', borderRadius: '8px', padding: '0.75rem', fontSize: '0.9rem' }}>{errorMessage}</div>
                        )}

                        <button
                            onClick={handleExport}
                            disabled={exportStatus === 'exporting' || !instanceUrl || !projectKey || !email || !apiToken}
                            style={{ width: '100%', marginTop: '1rem', background: 'linear-gradient(90deg, #0052CC, #2684FF)', margin: 0 }}
                        >
                            {exportStatus === 'exporting' ? 'Exporting...' : 'Connect & Export'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default JiraExportModal;
