import { useState } from 'react';
import DropZone from './components/DropZone';
import { ErrorBanner } from './components/ErrorBanner';
import MarkdownRenderer from './components/MarkdownRenderer';
import './App.css';

function App() {
  const [markdown, setMarkdown] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileLoaded = (content: string) => {
    setError(null);
    setMarkdown(content);
  };

  const handleError = (message: string) => {
    setError(message);
  };

  return (
    <div className="app">
      <DropZone
        onFileLoaded={handleFileLoaded}
        onError={handleError}
        hasContent={markdown !== null}
      />
      {error && <ErrorBanner message={error} />}
      {markdown !== null && <MarkdownRenderer content={markdown} />}
    </div>
  );
}

export default App;
