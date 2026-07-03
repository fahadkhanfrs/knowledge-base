import { useEffect, useRef } from 'react';

export function useHotkey(keys: string, callback: (e: KeyboardEvent) => void, options: { enableOnInputs?: boolean } = {}) {
  const callbackRef = useRef(callback);
  
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore key events on text inputs/textareas unless explicitly enabled
      if (!options.enableOnInputs) {
        const target = event.target as HTMLElement;
        if (
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable
        ) {
          // Exception: allow Ctrl+K command palette trigger even on inputs
          if (!(event.ctrlKey && event.key.toLowerCase() === 'k')) {
            return;
          }
        }
      }

      const parts = keys.toLowerCase().split('+');
      
      const ctrl = parts.includes('ctrl') || parts.includes('control');
      const alt = parts.includes('alt');
      const shift = parts.includes('shift');
      const meta = parts.includes('meta') || parts.includes('cmd') || parts.includes('command');
      
      const key = parts.filter(p => !['ctrl', 'control', 'alt', 'shift', 'meta', 'cmd', 'command'].includes(p))[0];

      const matchCtrl = ctrl ? event.ctrlKey : !event.ctrlKey;
      const matchAlt = alt ? event.altKey : !event.altKey;
      const matchShift = shift ? event.shiftKey : !event.shiftKey;
      const matchMeta = meta ? event.metaKey : !event.metaKey;
      
      const eventKey = event.key.toLowerCase();
      
      if (
        matchCtrl &&
        matchAlt &&
        matchShift &&
        matchMeta &&
        key === eventKey
      ) {
        event.preventDefault();
        callbackRef.current(event);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [keys, options.enableOnInputs]);
}
