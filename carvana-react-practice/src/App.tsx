import { useState } from 'react';
import { useVehicleSearch } from './hooks/useVehicleSearch';
import { FinancingModal } from './components/FinancingModal';
import { FinancingWizard } from './components/FinancingWizard';

export function App() {
  const [query, setQuery] = useState('');
  const { vehicles, isLoading, error } = useVehicleSearch(query);

  return (
    <main style={{ maxWidth: 640, margin: '2rem auto', fontFamily: 'sans-serif' }}>
      <h1>Carvana Vehicle Search (Practice)</h1>
      <label htmlFor="vehicle-search">Search by Make or Model</label>
      <input
        id="vehicle-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="e.g. Toyota, Civic..."
        style={{ display: 'block', width: '100%', padding: 8, marginTop: 4 }}
      />

      {isLoading && <p>Loading vehicles...</p>}
      {error && <p role="alert">{error}</p>}

      <ul>
        {vehicles.map((car) => (
          <li key={car.vin} style={{ marginBottom: 16 }}>
            <strong>
              {car.year} {car.make} {car.model}
            </strong>{' '}
            — ${car.price.toLocaleString()}
            <FinancingModal vehicleName={`${car.year} ${car.make} ${car.model}`} price={car.price} />
          </li>
        ))}
      </ul>
      <hr style={{ margin: '2rem 0' }} />
      <FinancingWizard />
    </main>
  );
}
