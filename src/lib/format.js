import { useEffect, useRef, useState } from 'react';

export function formatINR(amount) {
  const num = Math.round(Number(amount || 0));
  return `₹${num.toLocaleString('en-IN')}`;
}

export function useAnimatedNumber(target, duration = 520) {
  const [display, setDisplay] = useState(Number(target || 0));
  const prevRef = useRef(Number(target || 0));

  useEffect(() => {
    const startVal = prevRef.current;
    const endVal = Number(target || 0);
    if (startVal === endVal) return;

    const startTime = performance.now();
    let frameId;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (endVal - startVal) * eased;
      setDisplay(current);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        prevRef.current = endVal;
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration]);

  return display;
}

/**
 * Streams SSE events from POST /api/audit/stream cleanly over Fetch ReadableStream.
 */
export async function streamAuditRequest(payload, { onStage, onComplete, onError }) {
  const response = await fetch('/api/audit/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok || !response.body) {
    const errText = await response.text().catch(() => 'Server unavailable');
    throw new Error(errText || `HTTP ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const chunks = buffer.split('\n\n');
    buffer = chunks.pop() || '';

    for (const chunk of chunks) {
      const line = chunk
        .split('\n')
        .find((l) => l.startsWith('data: '));
      if (!line) continue;
      try {
        const parsed = JSON.parse(line.slice(6));
        if (parsed.type === 'stage') onStage?.(parsed.stage);
        else if (parsed.type === 'complete') onComplete?.(parsed.result);
        else if (parsed.type === 'error') onError?.(new Error(parsed.error));
      } catch {
        // Ignore partial chunk
      }
    }
  }
}
