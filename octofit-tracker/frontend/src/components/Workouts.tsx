import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Workout = {
  title: string;
  reason: string;
};

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ suggestions: Workout[] }>(
      '/api/workouts/suggestions/mona@example.com'
    )
      .then((data) => setSuggestions(data.suggestions))
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Unable to load workout suggestions');
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Workout Suggestions</h2>

        {loading && <p role="status">Loading workout suggestions...</p>}

        {!loading && error && (
          <p role="alert">
            Unable to load workout suggestions: {error}
          </p>
        )}

        {!loading && !error && suggestions.length === 0 && (
          <p>No workout suggestions available.</p>
        )}

        {!loading && !error &&
          suggestions.map((workout, index) => (
            <p key={index}>
              {workout.title} - {workout.reason}
            </p>
          ))}
      </div>
    </section>
  );
}