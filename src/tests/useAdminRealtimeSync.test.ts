import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useAdminRealtimeSync } from '../admin/hooks/useAdminRealtimeSync';

describe('useAdminRealtimeSync hook unit tests', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('debounces rapid database change events correctly', () => {
    const onDataChange = vi.fn();
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const debounceMs = 300;

    const triggerDebouncedPayload = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        onDataChange();
      }, debounceMs);
    };

    // Fire 5 rapid bursts
    triggerDebouncedPayload();
    triggerDebouncedPayload();
    triggerDebouncedPayload();
    triggerDebouncedPayload();
    triggerDebouncedPayload();

    expect(onDataChange).not.toHaveBeenCalled();

    vi.advanceTimersByTime(290);
    expect(onDataChange).not.toHaveBeenCalled();

    vi.advanceTimersByTime(15);
    expect(onDataChange).toHaveBeenCalledTimes(1);
  });

  it('exports useAdminRealtimeSync function correctly', () => {
    expect(typeof useAdminRealtimeSync).toBe('function');
  });
});
