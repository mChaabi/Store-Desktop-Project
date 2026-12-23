import { useEffect, useRef, useState } from 'react';

// Calls onChange for every stock message from the server. Returns true while the live connection is up.
export function useStockLive(onChange) {
  const [live, setLive] = useState(false);
  const handler = useRef(onChange);
  handler.current = onChange;

  useEffect(() => {
    const offLive = window.veloura.onLive(state => setLive(state.state === 'on'));
    const offStock = window.veloura.onStock(event => handler.current(event));
    return () => { offLive(); offStock(); };
  }, []);

  return live;
}