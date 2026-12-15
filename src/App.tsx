import { BatteryGestureLab } from './components/BatteryGestureLab';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <BatteryGestureLab />
    </ErrorBoundary>
  );
}
