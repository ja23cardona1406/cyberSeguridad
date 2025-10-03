import { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { CreateScan } from './components/CreateScan';
import { ScanDetail } from './components/ScanDetail';

type View = 'dashboard' | 'create' | 'detail';

function App() {
  const [view, setView] = useState<View>('dashboard');
  const [currentScanId, setCurrentScanId] = useState<string | null>(null);

  const handleCreateNew = () => {
    setView('create');
  };

  const handleScanCreated = (scanId: string) => {
    setCurrentScanId(scanId);
    setView('detail');
  };

  const handleViewScan = (scanId: string) => {
    setCurrentScanId(scanId);
    setView('detail');
  };

  const handleBackToDashboard = () => {
    setView('dashboard');
    setCurrentScanId(null);
  };

  return (
    <>
      {view === 'dashboard' && (
        <Dashboard onCreateNew={handleCreateNew} onViewScan={handleViewScan} />
      )}
      {view === 'create' && (
        <CreateScan onScanCreated={handleScanCreated} onBack={handleBackToDashboard} />
      )}
      {view === 'detail' && currentScanId && (
        <ScanDetail scanId={currentScanId} onBack={handleBackToDashboard} />
      )}
    </>
  );
}

export default App;
