import { useEffect, useRef, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { loadProjectFiles, type ProjectFile } from '@shared/projectFiles';

interface CodeDialogProps {
  projectId: string;
  projectTitle: string;
  onClose: () => void;
}

export default function CodeDialog({ projectId, projectTitle, onClose }: CodeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [files, setFiles] = useState<ProjectFile[] | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setFiles(null);
    setActiveIndex(0);
    setCopyStatus('idle');

    loadProjectFiles(projectId)
      .then((loaded) => {
        if (!cancelled) {
          setFiles(loaded);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Could not load sample code. Please try again.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [projectId, attempt]);

  const activeFile = files && files.length > 0 ? files[activeIndex] ?? files[0] : null;

  const handleCopy = async () => {
    if (!activeFile) return;
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus('idle');
    }, 2000);
  };

  return (
    <dialog
      ref={dialogRef}
      className="code-dialog"
      aria-labelledby="code-dialog-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          dialogRef.current?.close();
        }
      }}
    >
      <div className="code-dialog-inner">
        <div className="code-head">
          <div>
            <h2 id="code-dialog-title">{projectTitle}</h2>
            <p>Sample code excerpt</p>
          </div>
          <button
            type="button"
            className="sq"
            aria-label="Close sample code"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {loading && (
          <div className="code-state" role="status">
            <p>Loading sample code...</p>
          </div>
        )}

        {!loading && error && (
          <div className="code-state" role="alert">
            <p>{error}</p>
            <button
              type="button"
              className="btn"
              onClick={() => setAttempt((prev) => prev + 1)}
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && files && files.length === 0 && (
          <div className="code-state">
            <p>No sample code is available for this project.</p>
          </div>
        )}

        {!loading && !error && files && activeFile && (
          <>
            {files.length > 1 && (
              <div className="code-tabs" role="tablist" aria-label="Sample code files">
                {files.map((file, idx) => (
                  <button
                    key={file.name}
                    type="button"
                    role="tab"
                    id={`code-tab-${idx}`}
                    aria-selected={idx === activeIndex}
                    aria-controls={`code-panel-${idx}`}
                    className="code-tab"
                    onClick={() => {
                      setActiveIndex(idx);
                      setCopyStatus('idle');
                    }}
                  >
                    {file.name}
                  </button>
                ))}
              </div>
            )}

            <div className="code-toolbar">
              <span className="code-filename">{activeFile.name}</span>
              <button
                type="button"
                className="code-copy"
                onClick={handleCopy}
                aria-live="polite"
              >
                {copyStatus === 'copied' ? (
                  <>
                    <Check size={16} aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : copyStatus === 'failed' ? (
                  <>
                    <Copy size={16} aria-hidden="true" />
                    <span>Copy failed</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div
              className="code-scroll"
              role={files.length > 1 ? 'tabpanel' : undefined}
              id={files.length > 1 ? `code-panel-${activeIndex}` : undefined}
              aria-labelledby={files.length > 1 ? `code-tab-${activeIndex}` : undefined}
            >
              <pre>
                <code>{activeFile.content}</code>
              </pre>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
