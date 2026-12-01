import { useCallback, useState } from 'react';
import { LocationId } from './data/campusLocations';
import { SchoolMapCanvas } from './components/SchoolMapCanvas';
import { MapHUD } from './components/MapHUD';

export default function App() {
  const [selectedId, setSelectedId] = useState<LocationId>('overview');
  const [flyRequestVersion, setFlyRequestVersion] = useState(0);
  const [timeOfDay, setTimeOfDay] = useState(0.08);
  const [showAllLabels, setShowAllLabels] = useState(false);
  const [showExtinguishers, setShowExtinguishers] = useState(true);

  const handleSelectLocation = useCallback((id: LocationId) => {
    setSelectedId(id);
    setFlyRequestVersion((v) => v + 1);
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-sky-200">
      <SchoolMapCanvas
        selectedId={selectedId}
        timeOfDay={timeOfDay}
        showAllLabels={showAllLabels}
        showExtinguishers={showExtinguishers}
        flyRequestVersion={flyRequestVersion}
        onSelectLocation={handleSelectLocation}
      />
      <MapHUD
        selectedId={selectedId}
        timeOfDay={timeOfDay}
        showAllLabels={showAllLabels}
        showExtinguishers={showExtinguishers}
        onSelectLocation={handleSelectLocation}
        onChangeTimeOfDay={setTimeOfDay}
        onToggleAllLabels={setShowAllLabels}
        onToggleExtinguishers={setShowExtinguishers}
      />
    </main>
  );
}
