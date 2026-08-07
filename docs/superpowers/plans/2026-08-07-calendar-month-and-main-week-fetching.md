# Implementation Plan: Range-Based Schedule Fetching (Main Tab & Calendar Tab)

## Overview
This plan implements range-based RPC schedule fetching for both student frontend surfaces:
1. **Main Tab**: Fetches a 1-week rolling window (`today` to `today + 7 days`).
2. **Calendar Tab**: Fetches month-scoped data (`42-day calendar grid range` for the visible month).
3. **Admin App**: Unchanged (`fetchScheduleStream()` with no date bounds).

## Tasks

### Task 1: Update Database RPC Function
- Update `get_schedule_stream` in `supabase/migrations/20260805000000_denter_backend_schema.sql` to accept `p_from TIMESTAMPTZ DEFAULT NULL` and `p_to TIMESTAMPTZ DEFAULT NULL`.
- Filter `s.start_time >= p_from` and `s.start_time <= p_to` when parameters are provided.
- Verification: Run database unit tests `npm test`.

### Task 2: Implement Range Helpers & API Methods in `src/services/api.ts`
- Implement `getWeekRangeISO(startDate?: Date)` returning ISO strings for `00:00:00.000` of `startDate` to `23:59:59.999` of `startDate + 7 days`.
- Implement `getCalendarGridRangeISO(year: number, month: number)` returning ISO strings for the 42-cell grid range (including trailing/leading days of adjacent months).
- Implement `fetchScheduleStreamWeekCached(groupCode?: string, options?: ...)` caching under `schedule_stream_week:group:YYYY-MM-DD`.
- Implement `fetchScheduleStreamMonthCached(groupCode?: string, year?: number, month?: number, options?: ...)` caching under `schedule_stream_month:group:YYYY-MM`.
- Verification: Add unit tests for range calculations and API caching in `src/tests/cache.test.ts`.

### Task 3: Wire Main Tab (`src/App.tsx`)
- Update `App.tsx` schedule loader to call `api.fetchScheduleStreamWeekCached(groupCode)`.
- Verification: Run `npm run build` to verify no type or import errors.

### Task 4: Wire Calendar Tab (`src/components/ScheduleCalendar.tsx`)
- Update `ScheduleCalendar.tsx` to receive `activeGroupCode`.
- On visible month or group change, trigger `api.fetchScheduleStreamMonthCached(activeGroupCode, currentYear, currentMonth)`.
- Re-visiting previously loaded months loads instantly from `cacheManager` without RPC requests.
- Verification: Run build and unit test suite.

### Task 5: Full Suite Verification & Diagnostics
- Run test suite `npm test` and build check `npm run build`.
- Verify all tests pass cleanly.
