import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { ArtifactType, Generation } from './types';
import { ARTIFACT_OPTIONS, ArtifactOption, EXAMPLE_REQUIREMENTS, SUPPORTED_LANGUAGES } from './constants';
import { generateArtifact, generateBlockDiagram } from './services/geminiService';
import { exportStoriesToJira, JiraConfig } from './services/jiraService';
import { saveGeneration, getAllGenerations, deleteGeneration } from './services/dbService';
import JiraExportModal from './JiraExportModal';
import HistoryPanel from './HistoryPanel';

// --- Global Type Declaration for Mermaid, jsPDF, and PDF.js ---
declare global {
    interface Window {
        mermaid?: {
            initialize: (config: any) => void;
            run: (options?: { nodes?: Array<Element>, suppressErrors?: boolean }) => void;
            render: (id: string, text: string) => Promise<{ svg: string; bindFunctions?: (element: Element) => void }>;
        };
        jspdf?: any;
        pdfjsLib?: {
            GlobalWorkerOptions: {
                workerSrc: string;
            };
            getDocument: (src: any) => {
                promise: Promise<any>;
            };
        };
    }
}

// Configure the PDF.js worker
if (typeof window !== 'undefined' && window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.5.136/pdf.worker.min.mjs`;
}

// --- SVG Icons ---
const BrainCircuitIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 5a3 3 0 1 0-5.993.134" /><path d="M12 5a3 3 0 1 0 5.993.134" /><path d="M12 19a3 3 0 1 0-5.993-.134" /><path d="M12 19a3 3 0 1 0 5.993-.134" /><path d="M12 12a3 3 0 1 0-5.993.134" /><path d="M12 12a3 3 0 1 0 5.993.134" /><path d="M5.992 12.134A3 3 0 1 0 5.992 5" /><path d="M18.008 12.134A3 3 0 1 0 18.008 5" /><path d="M5.992 19a3 3 0 1 0 0-7.134" /><path d="M18.008 19a3 3 0 1 0 0-7.134" /><path d="M12 5a3 3 0 1 0 0-7.134" /><path d="M12 19a3 3 0 1 0 0 7.134" />
    </svg>
);

const CopyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>
);

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
);

const UploadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>
);

const JiraIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.232 2.334a1.033 1.033 0 00-1.023.003L.477 11.439a1.042 1.042 0 000 1.834l7.98 6.388a1.03 1.03 0 001.022.003l10.732-9.105a1.042 1.042 0 000-1.834L12.232 2.334zM3.24 12.33l8.038-6.818 4.757 4.035-8.04 6.818-4.755-4.035zm13.016-.017l-4.752-4.03L16.26 12.3l-4.756 4.03 4.752-4.017z" />
    </svg>
);

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
);

const HistoryIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M12 8v4l2 2" /></svg>
);

const SunIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></svg>
);

const MoonIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
);

// --- Sub-Components ---

const Header: React.FC<{ onToggleHistory: () => void; theme: 'light' | 'dark'; onToggleTheme: () => void; }> = ({ onToggleHistory, theme, onToggleTheme }) => (
    <header className="app-header">
        <div className="header-actions">
            <button
                onClick={onToggleHistory}
                className="header-btn"
                title="Toggle history panel"
            >
                <HistoryIcon />
                <span>History</span>
            </button>
            <button
                onClick={onToggleTheme}
                className="header-btn"
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
                {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
                <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
        </div>
        <h1>AI Software Requirements Analyzer</h1>
        <p className="header-subtitle">Automated generation of engineering artifacts from raw requirements.</p>
    </header>
);

const LoadingSpinner: React.FC<{ message: string }> = ({ message }) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '1rem' }}>
        <div style={{ width: '64px', height: '64px', border: '4px dashed var(--accent-primary)', borderRadius: '50%', animation: 'spin 1.5s linear infinite' }}></div>
        <p style={{ color: 'var(--accent-primary)' }}>{message}</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    </div>
);

const MermaidDiagram: React.FC<{ code: string; theme: 'light' | 'dark' }> = ({ code, theme }) => {
    const [svgContent, setSvgContent] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isRendering, setIsRendering] = useState(true);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const renderDiagram = async () => {
            setIsRendering(true);
            setError(null);
            setSvgContent(null);

            if (!window.mermaid || !code || !code.trim()) {
                setIsRendering(false);
                return;
            }

            const id = `mermaid-graph-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
            try {
                // Mermaid v10 render returns a promise
                const result = await window.mermaid.render(id, code);
                if (!result || !result.svg) {
                    throw new Error("Mermaid API returned an empty SVG. The diagram syntax may be invalid.");
                }
                setSvgContent(result.svg);
            } catch (e) {
                console.error("Mermaid rendering error:", e);
                const errorMessage = e instanceof Error ? e.message : (typeof e === 'object' && e !== null && 'message' in e) ? String((e as any).message) : "An unknown error occurred during rendering.";
                setError(errorMessage);
            } finally {
                setIsRendering(false);
            }
        };

        renderDiagram();
    }, [code, theme]);

    const handleDownloadPng = () => {
        if (!svgContent || !containerRef.current) return;
        const svgElement = containerRef.current.querySelector('svg');
        if (!svgElement) return;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Use a temporary div to get the natural size of the SVG
        const tempDiv = document.createElement('div');
        tempDiv.style.position = 'absolute';
        tempDiv.style.visibility = 'hidden';
        tempDiv.innerHTML = svgContent;
        document.body.appendChild(tempDiv);
        const tempSvg = tempDiv.querySelector('svg');
        if (!tempSvg) { document.body.removeChild(tempDiv); return; }

        const { width, height } = tempSvg.getBoundingClientRect();
        document.body.removeChild(tempDiv);

        const scale = 2; // For higher resolution
        canvas.width = width * scale;
        canvas.height = height * scale;

        const img = new Image();
        const svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        img.onload = () => {
            ctx.fillStyle = theme === 'dark' ? '#0b1220' : '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            const pngUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = 'diagram.png';
            link.href = pngUrl;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        };
        img.onerror = () => {
            console.error("Failed to load SVG image for canvas conversion.");
            URL.revokeObjectURL(url);
        };
        img.src = url;
    };

    if (isRendering) {
        return <div style={{ padding: '2rem', textAlign: 'center' }}>Rendering diagram...</div>;
    }

    if (error) {
        return (
            <div className="diagram-container">
                <div style={{ padding: '1rem', color: 'var(--danger-color)', border: '1px solid var(--danger-border)', background: 'var(--danger-bg)' }}>
                    <p style={{ fontWeight: 'bold', textAlign: 'left', marginBottom: '0.5rem' }}>Diagram Rendering Failed:</p>
                    <p style={{ fontSize: '0.9rem', marginBottom: '1rem', textAlign: 'left' }}>{error}</p>
                    <pre style={{ margin: 0 }}><code>{code}</code></pre>
                </div>
            </div>
        );
    }

    return (
        <div className="diagram-container">
            <div className="diagram-toolbar">
                <button onClick={handleDownloadPng}>Download PNG</button>
            </div>
            <div
                ref={containerRef}
                className="diagram-content diagram-animated"
                dangerouslySetInnerHTML={{ __html: svgContent || '' }}
            />
        </div>
    );
};


const OutputDisplay: React.FC<{ output: string; theme: 'light' | 'dark' }> = ({ output, theme }) => {
    const renderedParts = useMemo(() => {
        if (!output) return [];
        const codeBlockRegex = /(```[\s\S]*?```)/g;
        const parts = output.split(codeBlockRegex);

        return parts.map((part, index) => {
            if (part.startsWith('```mermaid')) {
                const code = part.replace(/^```mermaid\s*\n?/, '').replace(/```$/, '').trim();
                return <MermaidDiagram key={index} code={code} theme={theme} />;
            }
            if (part.startsWith('```')) {
                const code = part.replace(/^```\w*\s*\n?/, '').replace(/```$/, '').trim();
                return (<pre key={index}><code>{code}</code></pre>);
            }
            const lines = part.split('\n');
            const elements: React.ReactNode[] = [];
            let listItems: React.ReactNode[] = [];
            const flushList = () => {
                if (listItems.length > 0) {
                    elements.push(<ul key={`ul-${elements.length}`}>{listItems}</ul>);
                    listItems = [];
                }
            };
            const renderWithBold = (text: string) => text.split('**').map((chunk, i) => i % 2 === 1 ? <strong key={i}>{chunk}</strong> : chunk);

            lines.forEach((line, lineIndex) => {
                const key = `${index}-${lineIndex}`;
                if (line.startsWith('* ')) {
                    listItems.push(<li key={key}>{renderWithBold(line.substring(2))}</li>);
                } else {
                    flushList();
                    if (line.startsWith('## ')) elements.push(<h2 key={key} style={{ marginTop: '1.5rem', marginBottom: '0.5rem' }}>{renderWithBold(line.substring(3))}</h2>);
                    else if (line.startsWith('### ')) elements.push(<h3 key={key} style={{ marginTop: '1rem', marginBottom: '0.5rem' }}>{renderWithBold(line.substring(4))}</h3>);
                    else if (line.startsWith('# ')) elements.push(<h2 key={key} style={{ marginTop: '2rem', marginBottom: '1rem', fontSize: '1.8rem' }}>{renderWithBold(line.substring(2))}</h2>);
                    else if (line.trim() === '---') elements.push(<hr key={key} style={{ margin: '1.5rem 0', border: '1px solid var(--border-color)' }} />);
                    else if (line.trim().length > 0) elements.push(<p key={key} style={{ textAlign: 'left', marginBottom: '0.5rem' }}>{renderWithBold(line)}</p>);
                }
            });
            flushList();
            return <div key={index}>{elements}</div>;
        });
    }, [output, theme]);

    return <div style={{ textAlign: 'left' }}>{renderedParts}</div>;
};

// --- Main App Component ---

const App: React.FC = () => {
    const [requirements, setRequirements] = useState<string>('');
    const [selectedArtifact, setSelectedArtifact] = useState<ArtifactType>(ArtifactType.SRS);
    const [selectedLanguage, setSelectedLanguage] = useState<string>(SUPPORTED_LANGUAGES[0]);
    const [output, setOutput] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState<string>('AI is analyzing... this may take a moment.');
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Diagram Converter state
    const [converterInput, setConverterInput] = useState<string>('');
    const [converterOutput, setConverterOutput] = useState<string>('');
    const [isConverting, setIsConverting] = useState<boolean>(false);
    const [converterError, setConverterError] = useState<string | null>(null);

    // Theme state
    const [theme, setTheme] = useState<'light' | 'dark'>('dark');

    // History state
    const [history, setHistory] = useState<Generation[]>([]);
    const [isHistoryPanelOpen, setIsHistoryPanelOpen] = useState(false);

    // Jira state
    const [isJiraModalOpen, setIsJiraModalOpen] = useState(false);
    const [jiraExportStatus, setJiraExportStatus] = useState<'idle' | 'exporting' | 'success' | 'error'>('idle');
    const [jiraErrorMessage, setJiraErrorMessage] = useState<string | null>(null);
    const [jiraSuccessCount, setJiraSuccessCount] = useState(0);

    const toggleHistoryPanel = () => setIsHistoryPanelOpen(prev => !prev);
    const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

    const refreshHistory = useCallback(async () => {
        const generations = await getAllGenerations();
        setHistory(generations);
    }, []);

    useEffect(() => {
        refreshHistory();
    }, [refreshHistory]);

    useEffect(() => {
        document.body.setAttribute('data-theme', theme);
        if (window.mermaid) {
            window.mermaid.initialize({ startOnLoad: false, theme: theme === 'dark' ? 'dark' : 'default' });
        }
    }, [theme]);

    const handleGenerate = useCallback(async () => {
        setLoadingMessage('AI is analyzing... this may take a moment.');
        setIsLoading(true);
        setError(null);
        setOutput('');

        const selectedOption = ARTIFACT_OPTIONS.find(opt => opt.id === selectedArtifact);
        if (!selectedOption) {
            setError('Invalid artifact type selected.');
            setIsLoading(false);
            return;
        }

        try {
            let prompt = selectedOption.prompt;
            if (selectedArtifact === ArtifactType.CODE_BOILERPLATE) {
                prompt = prompt.replace(/{language}/g, selectedLanguage);
            }
            const result = await generateArtifact(requirements, prompt);

            await saveGeneration({ requirements, artifactType: selectedArtifact, output: result });
            await refreshHistory();
            setOutput(result);
        } catch (e: any) {
            setError(e.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [requirements, selectedArtifact, selectedLanguage, refreshHistory]);

    const handleCopy = () => {
        if (!output) return;
        navigator.clipboard.writeText(output).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            setError("Failed to copy text to clipboard.");
        });
    };

    const handleDownload = () => {
        if (!output) return;
        const artifactInfo = ARTIFACT_OPTIONS.find(opt => opt.id === selectedArtifact);
        const artifactName = artifactInfo?.label.toLowerCase().replace(/ /g, '-') || 'artifact';

        if (selectedArtifact === ArtifactType.SRS) {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            const pdfContent = output
                .replace(/## (.*)/g, '\n\n$1\n--------------------------')
                .replace(/### (.*)/g, '\n\n$1\n')
                .replace(/\*\*([^*]+)\*\*/g, '$1')
                .replace(/\* (.*)/g, '  - $1');

            doc.text(pdfContent, 10, 10, { maxWidth: 190 });
            doc.save(`${artifactName}.pdf`);
            return;
        }

        const link = document.createElement('a');
        const blob = new Blob([output], { type: 'text/markdown;charset=utf-8' });
        link.download = `${artifactName}.md`;
        link.href = URL.createObjectURL(blob);

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleLoadExample = () => setRequirements(EXAMPLE_REQUIREMENTS);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setError(null);
        setLoadingMessage('Processing uploaded file...');
        setIsLoading(true);

        try {
            if (file.type === 'application/pdf') {
                const reader = new FileReader();
                reader.onload = async (e) => {
                    try {
                        if (!window.pdfjsLib) {
                            throw new Error('PDF.js library is not loaded');
                        }
                        const typedArray = new Uint8Array(e.target?.result as ArrayBuffer);
                        const pdf = await window.pdfjsLib.getDocument(typedArray).promise;
                        let fullText = '';
                        for (let i = 1; i <= pdf.numPages; i++) {
                            const page = await pdf.getPage(i);
                            const textContent = await page.getTextContent();
                            const pageText = textContent.items.map(item => ('str' in item ? item.str : '')).join(' ');
                            fullText += pageText + '\n\n';
                        }
                        setRequirements(fullText.trim());
                    } catch (pdfError) {
                        console.error("PDF parsing error:", pdfError);
                        setError("Failed to parse the PDF file. It might be corrupted or in an unsupported format.");
                    } finally {
                        setIsLoading(false);
                    }
                };
                reader.onerror = () => {
                    setError("Failed to read the PDF file.");
                    setIsLoading(false);
                };
                reader.readAsArrayBuffer(file);
            } else { // Handle .txt, .md
                const reader = new FileReader();
                reader.onload = (e) => {
                    const text = e.target?.result as string;
                    setRequirements(text);
                    setIsLoading(false);
                };
                reader.onerror = () => {
                    setError("Failed to read the uploaded file.");
                    setIsLoading(false);
                };
                reader.readAsText(file);
            }
        } catch (e) {
            setError("An unexpected error occurred while processing the file.");
            setIsLoading(false);
        } finally {
            if (event.target) {
                event.target.value = ''; // Allow re-uploading the same file
            }
        }
    };

    const handleConvertDiagram = async () => {
        if (!converterInput.trim()) {
            setConverterError("Please paste Mermaid code into the text area.");
            return;
        }
        setIsConverting(true);
        setConverterError(null);
        setConverterOutput('');

        try {
            const result = await generateBlockDiagram(converterInput);
            setConverterOutput(result);
        } catch (e: any) {
            setConverterError(e.message || 'An unexpected error occurred during conversion.');
        } finally {
            setIsConverting(false);
        }
    };

    const handleJiraExport = async (config: JiraConfig) => {
        setJiraExportStatus('exporting');
        setJiraErrorMessage(null);
        try {
            const count = await exportStoriesToJira(config, output);
            setJiraSuccessCount(count);
            setJiraExportStatus('success');
        } catch (e: any) {
            setJiraErrorMessage(e.message || 'An unknown error occurred during export.');
            setJiraExportStatus('error');
        }
    };

    const openJiraModal = () => {
        setJiraExportStatus('idle');
        setJiraErrorMessage(null);
        setJiraSuccessCount(0);
        setIsJiraModalOpen(true);
    };

    const handleLoadGeneration = (generation: Generation) => {
        setRequirements(generation.requirements);
        setSelectedArtifact(generation.artifactType);
        setOutput(generation.output);
        setIsHistoryPanelOpen(false); // Close panel on load
    };

    const handleDeleteGeneration = async (id: number) => {
        await deleteGeneration(id);
        await refreshHistory();
    };

    const currentArtifact = ARTIFACT_OPTIONS.find(opt => opt.id === selectedArtifact);

    return (
        <div style={{ position: 'relative', overflowX: 'hidden' }}>
            <Header onToggleHistory={toggleHistoryPanel} theme={theme} onToggleTheme={toggleTheme} />
            <HistoryPanel
                generations={history}
                onLoad={handleLoadGeneration}
                onDelete={handleDeleteGeneration}
                isOpen={isHistoryPanelOpen}
            />
            <main className={isHistoryPanelOpen ? 'shifted' : ''}>
                <div className="main-content" style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
                    {/* Input Panel */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2rem', minWidth: '300px' }}>
                        <div className="section-box" style={{ flexGrow: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h2 style={{ margin: 0 }}>1. Enter Requirements</h2>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button onClick={handleLoadExample} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>Load Example</button>
                                    <button onClick={() => fileInputRef.current?.click()} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <UploadIcon />
                                        Upload
                                    </button>
                                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".txt,.md,.pdf" style={{ display: 'none' }} />
                                </div>
                            </div>
                            <textarea
                                id="requirements-input"
                                value={requirements}
                                onChange={(e) => setRequirements(e.target.value)}
                                placeholder="e.g., 'The system should allow users to register with an email and password...'"
                                style={{ flexGrow: 1, height: '200px' }}
                            />
                        </div>
                        <div className="section-box">
                            <h2 style={{ margin: 0, marginBottom: '1rem' }}>2. Choose Artifact</h2>
                            <div className="artifact-buttons">
                                {ARTIFACT_OPTIONS.map((option: ArtifactOption) => (
                                    <button
                                        key={option.id}
                                        onClick={() => setSelectedArtifact(option.id)}
                                        className={selectedArtifact === option.id ? 'selected' : ''}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="section-box">
                            <p style={{ textAlign: 'left', margin: '0 0 1rem 0' }}>{currentArtifact?.description}</p>
                            {selectedArtifact === ArtifactType.CODE_BOILERPLATE && (
                                <div style={{ marginBottom: '1rem' }}>
                                    <label htmlFor="language-select" style={{ display: 'block', marginBottom: '0.5rem', textAlign: 'left' }}>Select Language:</label>
                                    <select
                                        id="language-select"
                                        value={selectedLanguage}
                                        onChange={(e) => setSelectedLanguage(e.target.value)}
                                        style={{ width: '100%', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.7rem', color: 'var(--text-primary)' }}
                                    >
                                        {SUPPORTED_LANGUAGES.map(lang => (
                                            <option key={lang} value={lang} style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>{lang}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            <button
                                onClick={handleGenerate}
                                disabled={isLoading || !requirements}
                                style={{ width: '100%', padding: '0.8rem', fontSize: '1.1rem', margin: 0 }}
                            >
                                {isLoading ? 'Generating...' : `Generate ${currentArtifact?.label}`}
                            </button>
                        </div>
                        <div className="section-box">
                            <h2 style={{ margin: 0, marginBottom: '1rem' }}>Diagram Converter</h2>
                            <p style={{ textAlign: 'left', margin: '0 0 1rem 0', color: 'var(--text-secondary)' }}>
                                Paste any detailed Mermaid.js code to generate a simplified block diagram.
                            </p>
                            <textarea
                                value={converterInput}
                                onChange={(e) => setConverterInput(e.target.value)}
                                placeholder="Paste Mermaid.js code here..."
                                style={{ height: '150px', marginBottom: '1rem' }}
                            />
                            <button
                                onClick={handleConvertDiagram}
                                disabled={isConverting}
                                style={{ width: '100%', padding: '0.8rem', fontSize: '1.1rem', margin: 0 }}
                            >
                                {isConverting ? 'Converting...' : 'Generate Block Diagram'}
                            </button>
                            {converterError && (
                                <div style={{ marginTop: '1rem', color: 'var(--danger-color)', background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', borderRadius: '8px', padding: '1rem' }}>
                                    {converterError}
                                </div>
                            )}
                            {converterOutput && (
                                <div style={{ marginTop: '1rem' }}>
                                    <MermaidDiagram code={converterOutput} theme={theme} />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Output Panel */}
                    <div className="section-box" style={{ flex: 1, minWidth: '300px', minHeight: '500px' }}>
                        <div style={{ position: 'relative', height: '100%' }}>
                            <div style={{ position: 'absolute', top: '-0.5rem', right: '-0.5rem', zIndex: 10, display: 'flex', gap: '0.5rem' }}>
                                {output && !isLoading && (
                                    <>
                                        {selectedArtifact === ArtifactType.USER_STORIES && (
                                            <button onClick={openJiraModal} style={{ background: 'linear-gradient(90deg, #0052CC, #2684FF)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <JiraIcon />
                                                Export to Jira
                                            </button>
                                        )}
                                        <button onClick={handleDownload} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <DownloadIcon />
                                            Download
                                        </button>
                                        <button onClick={handleCopy} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            {copied ? <CheckIcon /> : <CopyIcon />}
                                            {copied ? 'Copied!' : 'Copy'}
                                        </button>
                                    </>
                                )}
                            </div>
                            <div style={{ height: '100%', overflowY: 'auto', paddingRight: '1rem' }}>
                                {isLoading && <LoadingSpinner message={loadingMessage} />}
                                {error && <div style={{ color: 'var(--danger-color)', background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', borderRadius: '8px', padding: '1rem' }}>{error}</div>}
                                {!isLoading && !error && !output && (
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        <BrainCircuitIcon />
                                        <p style={{ marginTop: '1rem' }}>Your generated artifact will appear here.</p>
                                    </div>
                                )}
                                {output && <OutputDisplay output={output} theme={theme} />}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <JiraExportModal
                isOpen={isJiraModalOpen}
                onClose={() => setIsJiraModalOpen(false)}
                onExport={handleJiraExport}
                exportStatus={jiraExportStatus}
                errorMessage={jiraErrorMessage}
                successCount={jiraSuccessCount}
            />
        </div>
    );
};

export default App;