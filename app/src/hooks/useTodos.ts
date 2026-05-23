import { useMemo } from 'react';
import { useTodoStore } from '../store/todoStore';
import { TodoItem } from '../types/todo';
import { extractKnownTokens } from '../lib/parser';
import { format } from 'date-fns';

const today = () => format(new Date(), 'yyyy-MM-dd');

export function useInboxItems(): TodoItem[] {
  const items = useTodoStore((s) => s.items);
  const filters = useTodoStore((s) => s.activeFilters);
  const todayStr = today();

  return useMemo(() => {
    return items.filter((item) => {
      if (item.completed) return false;
      if (item.projects.length > 0) return false;
      // Hide items with a future threshold
      if (item.threshold && item.threshold > todayStr) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (!item.text.toLowerCase().includes(q)) return false;
      }
      if (filters.contexts.length > 0) {
        if (!filters.contexts.some((c) => item.contexts.includes(c))) return false;
      }
      return true;
    });
  }, [items, filters, todayStr]);
}

export function useTodayItems(): TodoItem[] {
  const items = useTodoStore((s) => s.items);
  const todayStr = today();

  return useMemo(() => {
    return items.filter((item) => {
      if (item.completed) return false;
      const dueToday = item.due !== undefined && item.due <= todayStr;
      const scheduledToday = item.threshold === todayStr;
      return dueToday || scheduledToday;
    });
  }, [items, todayStr]);
}

export function useProjectItems(): Map<string, TodoItem[]> {
  const items = useTodoStore((s) => s.items);
  const filters = useTodoStore((s) => s.activeFilters);
  const todayStr = today();

  return useMemo(() => {
    const map = new Map<string, TodoItem[]>();
    for (const item of items) {
      if (item.completed) continue;
      if (item.threshold && item.threshold > todayStr) continue;
      if (item.projects.length === 0) continue;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (!item.text.toLowerCase().includes(q)) continue;
      }
      if (filters.projects.length > 0 && !filters.projects.some((p) => item.projects.includes(p))) continue;
      for (const proj of item.projects) {
        if (!map.has(proj)) map.set(proj, []);
        map.get(proj)!.push(item);
      }
    }
    return map;
  }, [items, filters, todayStr]);
}

export function useLogbookItems(): TodoItem[] {
  return useTodoStore((s) => s.doneItems);
}

export function useKnownTokens() {
  const items = useTodoStore((s) => s.items);
  return useMemo(() => extractKnownTokens(items), [items]);
}
