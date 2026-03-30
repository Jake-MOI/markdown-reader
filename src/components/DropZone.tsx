import { useState, useCallback } from 'react';
import { validateFile, readFileAsText } from '../utils/validation';
import './DropZone.css';

interface DropZoneProps {
  onFileLoaded: (content: string) => void;
  onError: (message: string) => void;
  hasContent: boolean;
}

export default function DropZone({ onFileLoaded, onError, hasContent }: DropZoneProps) {
  const [dragOver, setDragOver] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);

      if (!e.dataTransfer.files.length) return;

      const file = e.dataTransfer.files[0];
      const result = validateFile(file);

      if (!result.valid) {
        onError(result.error!);
        return;
      }

      if (result.warning) {
        onError(result.warning);
      }

      try {
        const content = await readFileAsText(file);
        onFileLoaded(content);
      } catch {
        onError('Could not read the file. Please try again.');
      }
    },
    [onFileLoaded, onError],
  );

  const baseClass = hasContent ? 'dropzone dropzone--overlay' : 'dropzone dropzone--empty';
  const className = dragOver ? `${baseClass} dropzone--dragover` : baseClass;

  if (hasContent) {
    return (
      <div
        className={className}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        role="region"
        aria-label="Drop a new Markdown file to replace content"
      >
        {dragOver && <p className="dropzone__title">Drop to replace</p>}
      </div>
    );
  }

  return (
    <div
      className={className}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      role="region"
      aria-label="Drop a Markdown file here"
    >
      <div className="dropzone__icon" aria-hidden="true">📄</div>
      <p className="dropzone__title">Drop a Markdown file here</p>
      <p className="dropzone__subtitle">Supports .md and .markdown files</p>
    </div>
  );
}
