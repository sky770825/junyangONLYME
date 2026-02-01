/**
 * 文章收藏（存檔）功能
 * 使用 localStorage 儲存已收藏的文章 ID
 */
import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'junyang-saved-articles';
const EVENT_KEY = 'junyang-saved-articles-changed';

function getSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setSavedIds(ids: string[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  window.dispatchEvent(new CustomEvent(EVENT_KEY, { detail: ids }));
}

export function useSavedArticles() {
  const [savedIds, setSavedIdsState] = useState<string[]>(() => getSavedIds());

  useEffect(() => {
    const handler = () => setSavedIdsState(getSavedIds());
    window.addEventListener(EVENT_KEY, handler);
    return () => window.removeEventListener(EVENT_KEY, handler);
  }, []);

  const toggleSave = useCallback((articleId: string) => {
    const ids = getSavedIds();
    const next = ids.includes(articleId)
      ? ids.filter(id => id !== articleId)
      : [...ids, articleId];
    setSavedIds(next);
  }, []);

  const isSaved = useCallback((articleId: string) => savedIds.includes(articleId), [savedIds]);

  const savedCount = savedIds.length;

  return { savedIds, isSaved, toggleSave, savedCount };
}
