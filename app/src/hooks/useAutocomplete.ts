import { useMemo, useState, useCallback } from 'react';
import { useKnownTokens } from './useTodos';

interface AutocompleteState {
  suggestions: string[];
  prefix: string | null;
  onSelect: (suggestion: string, currentText: string) => string;
}

export function useAutocomplete(text: string): AutocompleteState {
  const { projects, contexts } = useKnownTokens();

  return useMemo(() => {
    const words = text.split(' ');
    const lastWord = words[words.length - 1];

    if (lastWord.startsWith('+') && lastWord.length > 1) {
      const partial = lastWord.slice(1).toLowerCase();
      const suggestions = projects.filter((p) =>
        p.toLowerCase().startsWith(partial) && p.toLowerCase() !== partial
      );
      return {
        suggestions,
        prefix: '+',
        onSelect: (s, currentText) => {
          const parts = currentText.split(' ');
          parts[parts.length - 1] = '+' + s;
          return parts.join(' ') + ' ';
        },
      };
    }

    if (lastWord.startsWith('@') && lastWord.length > 1) {
      const partial = lastWord.slice(1).toLowerCase();
      const suggestions = contexts.filter((c) =>
        c.toLowerCase().startsWith(partial) && c.toLowerCase() !== partial
      );
      return {
        suggestions,
        prefix: '@',
        onSelect: (s, currentText) => {
          const parts = currentText.split(' ');
          parts[parts.length - 1] = '@' + s;
          return parts.join(' ') + ' ';
        },
      };
    }

    return { suggestions: [], prefix: null, onSelect: (_, t) => t };
  }, [text, projects, contexts]);
}
