import { Car } from '../types';
import { fetchVehicles } from '../api/mockVehicles';
import { useEffect, useState } from 'react';

export type UseVehicleSearchResult = {
  vehicles: Car[];
  isLoading: boolean;
  error: string | null;
};


/**
 * Custom hook to search vehicles by query string.
 * See `useVehicleSearch.test.ts` for the expected behavior.
 */
export function useVehicleSearch(query: string): UseVehicleSearchResult {
  const [vehicles, setVehicles] = useState<Car[]>([])
  const [isLoading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // well, normally, youd' call fetch here

  const [debouncedQuery, setDebouncedQuery] = useState(query)

  // debounce
  useEffect(() => {
    setError(null)
    const controller = new AbortController(); // standard ES6

    setLoading(true)
    console.log("sending query: ", debouncedQuery)
    fetchVehicles(debouncedQuery, controller.signal)
      .then((data) => {
        setVehicles(data);
      }).catch((err) => {
        if (err?.name !== 'AbortError') {
          setError('Error fetching vehicles: ' + err);
        }
      }).finally(() => {
        if(!controller.signal.aborted) setLoading(false); // fire this only if not aborted
      });

    // setTimeout(() => {
    //   if(isLoading) {
    //     setError("Error: timed out");
    //     controller.abort();
    //   }
    // }, 5000) // abort after 5 seconds

    return () => {
      setLoading(false);
      controller.abort();
    }

  }, [debouncedQuery])

  // only setLoading once every 300ms
  useEffect(() => {
    let debouncer = setTimeout((() => setDebouncedQuery(query)), 300)
    return () => clearTimeout(debouncer)
  },[query])
  
  // I thought this was supposed to be a cleanup function, guess I don't understand it enough.
  return {
    vehicles,
    isLoading,
    error
  }



}


