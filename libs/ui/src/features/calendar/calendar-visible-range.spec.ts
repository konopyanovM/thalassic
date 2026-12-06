import { calendarVisibleRange } from './calendar-visible-range';

const ACTIVE_DATE = new Date(2026, 6, 20);

describe('calendarVisibleRange', () => {
  it('spans the whole month grid, outside days included', () => {
    expect(calendarVisibleRange({ view: 'month', activeDate: ACTIVE_DATE, weekStartsOn: 1 })).toEqual({
      start: new Date(2026, 5, 29),
      end: new Date(2026, 7, 10),
    });
  });

  it('widens the month grid by a week per peek edge', () => {
    expect(
      calendarVisibleRange({
        view: 'month',
        activeDate: ACTIVE_DATE,
        weekStartsOn: 1,
        peekWeeks: { before: 1, after: 1 },
      }),
    ).toEqual({ start: new Date(2026, 5, 22), end: new Date(2026, 7, 17) });
  });

  it('spans only the week holding the collapse date while the month grid is collapsed', () => {
    expect(
      calendarVisibleRange({
        view: 'month',
        activeDate: new Date(2026, 11, 1),
        weekStartsOn: 1,
        collapsedTo: new Date(2026, 11, 2),
      }),
    ).toEqual({ start: new Date(2026, 10, 30), end: new Date(2026, 11, 7) });
  });

  it('spans a run of weeks from the week holding the 1st', () => {
    expect(
      calendarVisibleRange({
        view: 'month',
        activeDate: new Date(2026, 11, 10),
        weekStartsOn: 1,
        weeks: 8,
      }),
    ).toEqual({ start: new Date(2026, 10, 30), end: new Date(2027, 0, 25) });
  });

  it('spans only the week holding the collapse date while a run is collapsed', () => {
    expect(
      calendarVisibleRange({
        view: 'month',
        activeDate: new Date(2026, 11, 10),
        weekStartsOn: 1,
        weeks: 8,
        collapsedTo: new Date(2026, 11, 2),
      }),
    ).toEqual({ start: new Date(2026, 10, 30), end: new Date(2026, 11, 7) });
  });

  it('spans the week holding the active date', () => {
    expect(calendarVisibleRange({ view: 'week', activeDate: ACTIVE_DATE, weekStartsOn: 0 })).toEqual({
      start: new Date(2026, 6, 19),
      end: new Date(2026, 6, 26),
    });
  });

  it('spans the active day', () => {
    expect(calendarVisibleRange({ view: 'day', activeDate: ACTIVE_DATE, weekStartsOn: 1 })).toEqual({
      start: new Date(2026, 6, 20),
      end: new Date(2026, 6, 21),
    });
  });

  it('spans the month proper in the agenda', () => {
    expect(calendarVisibleRange({ view: 'agenda', activeDate: ACTIVE_DATE, weekStartsOn: 1 })).toEqual({
      start: new Date(2026, 6, 1),
      end: new Date(2026, 7, 1),
    });
  });
});
