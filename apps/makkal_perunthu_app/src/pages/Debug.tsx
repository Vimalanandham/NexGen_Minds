import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveBuses } from '@/hooks/useLiveBuses';

const Debug = () => {
  const navigate = useNavigate();
  const { buses, isLoading, error, lastUpdate } = useLiveBuses(true);
  const [apiStatus, setApiStatus] = useState<string>('checking...');
  const [backendStatus, setBackendStatus] = useState<string>('checking...');

  useEffect(() => {
    // Check backend connectivity
    const checkBackend = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/simulation/buses/live', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });
        
        if (response.ok) {
          const data = await response.json();
          setBackendStatus(`✅ Connected! Got ${data.buses?.length || 0} buses`);
          setApiStatus(`API Response: ${JSON.stringify(data, null, 2)}`);
        } else {
          setBackendStatus(`❌ HTTP ${response.status}`);
        }
      } catch (err: any) {
        setBackendStatus(`❌ ${err.message}`);
      }
    };

    checkBackend();
    const interval = setInterval(checkBackend, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6 font-mono">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded"
      >
        ← Back
      </button>

      <h1 className="text-3xl font-bold mb-6">🔍 Real-Time Bus Service Debug</h1>

      {/* Backend Status */}
      <div className="bg-gray-800 rounded p-4 mb-4 border border-gray-700">
        <h2 className="text-xl font-bold mb-2">Backend Connection</h2>
        <pre className="text-yellow-400">{backendStatus}</pre>
      </div>

      {/* Hook Status */}
      <div className="bg-gray-800 rounded p-4 mb-4 border border-gray-700">
        <h2 className="text-xl font-bold mb-2">useLiveBuses Hook Status</h2>
        <p>🔄 Loading: {isLoading ? '✅ Yes' : '❌ No'}</p>
        <p>📊 Buses: {buses.length}</p>
        <p>⏰ Last Update: {lastUpdate ? new Date(lastUpdate).toLocaleTimeString() : 'Never'}</p>
        <p>❌ Error: {error || 'None'}</p>
      </div>

      {/* Live Buses List */}
      <div className="bg-gray-800 rounded p-4 mb-4 border border-gray-700">
        <h2 className="text-xl font-bold mb-2">Live Buses ({buses.length})</h2>
        {buses.length === 0 ? (
          <p className="text-red-400">No buses received!</p>
        ) : (
          <div className="space-y-2">
            {buses.map((bus, idx) => (
              <div key={idx} className="bg-gray-700 p-3 rounded text-sm">
                <p className="font-bold text-green-400">{bus.bus_name}</p>
                <p>ID: {bus.bus_id}</p>
                <p>Occupancy: {bus.occupancy}/{bus.capacity} ({Math.round((bus.occupancy/bus.capacity)*100)}%)</p>
                <p>Position: ({bus.position.x}, {bus.position.y})</p>
                <p>Speed: {bus.speed.toFixed(2)} m/s</p>
                <p>Status: {bus.is_moving ? '🟢 Moving' : '🔴 Stopped'}</p>
                <p>Stop: {bus.current_stop}</p>
                <p>Driver: {bus.driver}</p>
                <p>Conductor: {bus.conductor}</p>
                <p>Last Update: {new Date(bus.timestamp).toLocaleTimeString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Raw API Response */}
      <div className="bg-gray-800 rounded p-4 border border-gray-700">
        <h2 className="text-xl font-bold mb-2">Raw API Response</h2>
        <pre className="text-green-400 text-xs overflow-auto max-h-96">
          {apiStatus}
        </pre>
      </div>
    </div>
  );
};

export default Debug;
