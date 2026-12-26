import { useEffect, useState } from 'react';

export type Route = { path: string };

function readHash(): string {
  const raw = window.location.hash.replace(/^#/, '');
  const clean = raw.split('?')[0];
  return clean.startsWith('/') ? clean : `/${clean}`;
}

export function useHashRoute(): string {
  const [path, setPath] = useState<string>(readHash);

  useEffect(() => {
    const onChange = () => {
      setPath(readHash());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return path;
}

export function navigate(path: string) {
  window.location.hash = path;
}

export function goHome() {
  navigate('/');
}
