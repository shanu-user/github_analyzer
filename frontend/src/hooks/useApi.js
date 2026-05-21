import { useState, useEffect } from "react";

/**
 * useApi — simple data-fetching hook
 *
 * Usage:
 *   const { data, loading, error } = useApi("/api/repos/facebook/react/summary");
 *
 * Pass a deps array as the second argument if the URL depends on state:
 *   const { data } = useApi(`/api/repos/${owner}/${repo}/issues?state=${state}`, [state]);
 */
export function useApi(url, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);
    setData(null);

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!cancelled) {
          setData(json);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, ...deps]);

  return { data, loading, error };
}
