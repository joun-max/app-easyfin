import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

const FieldHighlightContext = createContext({
  highlightedFields: new Map(),
  highlightField: () => {},
  removeHighlight: () => {},
  clearHighlights: () => {}
});

export function FieldHighlightProvider({ children }) {
  const [highlightedFields, setHighlightedFields] = useState(() => new Map());

  const highlightField = useCallback((path, type = 'open', reason = '') => {
    setHighlightedFields((previous) => {
      const updated = new Map(previous);

      updated.set(String(path), {
        type,
        reason: String(reason ?? '')
      });

      return updated;
    });
  }, []);

  const removeHighlight = useCallback((path) => {
    setHighlightedFields((previous) => {
      if (!previous.has(String(path))) return previous;

      const updated = new Map(previous);
      updated.delete(String(path));

      return updated;
    });
  }, []);

  const clearHighlights = useCallback(() => setHighlightedFields(new Map()), []);

  const contextValue = useMemo(
    () => ({
      highlightedFields,
      highlightField,
      removeHighlight,
      clearHighlights
    }),
    [highlightedFields, highlightField, removeHighlight, clearHighlights]
  );

  return (
    <FieldHighlightContext.Provider value={contextValue}>{children}</FieldHighlightContext.Provider>
  );
}

export function useFieldHighlight() {
  return useContext(FieldHighlightContext);
}

/** Returns the border color for each highlighting type. */
export function getHighlightColor(entry) {
  if (!entry) return '';

  if (entry.type === 'set') return '#1976d2';
  if (entry.type === 'active') return '#0d47a1';

  return '#42a5f5';
}

function getHighlightBackground(entry) {
  if (!entry) return 'transparent';

  if (entry.type === 'set') return 'rgba(25,118,210,0.06)';
  if (entry.type === 'active') return 'rgba(13,71,161,0.14)';

  return 'rgba(66,165,245,0.10)';
}

/** MUI sx styles for highlighted outlined input fields. */
export function getHighlightStyles(entry) {
  if (!entry) return {};

  const color = getHighlightColor(entry);
  const borderWidth = entry.type === 'active' ? 3 : 2;

  return {
    '& .MuiOutlinedInput-root': {
      backgroundColor: getHighlightBackground(entry),
      '& fieldset': {
        borderColor: color,
        borderWidth
      },
      '&:hover fieldset': {
        borderColor: color
      },
      '&.Mui-focused fieldset': {
        borderColor: color
      }
    },
    '& .MuiInputLabel-root': {
      color
    },
    '& .MuiFormHelperText-root': {
      color
    }
  };
}

/** Styles for fields that do not use an outlined TextField. */
export function getHighlightBorderStyles(entry) {
  if (!entry) return {};

  const color = getHighlightColor(entry);

  return {
    border: `${entry.type === 'active' ? 3 : 2}px solid ${color}`,
    borderRadius: '6px',
    backgroundColor: getHighlightBackground(entry),
    px: 1,
    py: 0.5
  };
}

/** Adds a DOM attribute so the chat can locate the field. */
export function getFieldAttributes(path) {
  return {
    'data-feldpfad': String(path ?? '')
  };
}

/** Scrolls to a highlighted field if it exists in the DOM. */
export function scrollToField(path) {
  if (typeof document === 'undefined' || !path) return false;

  const target = document.querySelector(`[data-feldpfad="${String(path).replace(/"/g, '\\"')}"]`);

  if (!target) return false;

  target.scrollIntoView?.({
    behavior: 'smooth',
    block: 'center'
  });

  return true;
}
