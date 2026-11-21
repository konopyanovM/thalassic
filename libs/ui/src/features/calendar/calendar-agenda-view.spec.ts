import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ru } from 'date-fns/locale';
import { LOCALE_CONFIG } from '../../abstract/locale';
import { CalendarAgendaView } from './calendar-agenda-view';
import { CalendarEvent } from './calendar.types';

describe('CalendarAgendaView', () => {
  let fixture: ComponentFixture<CalendarAgendaView>;

  const query = (selector: string) =>
    (fixture.nativeElement as HTMLElement).querySelectorAll(selector);

  const setEvents = (events: CalendarEvent[]) => {
    fixture.componentRef.setInput('activeDate', new Date(2026, 6, 20));
    fixture.componentRef.setInput('events', events);
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CalendarAgendaView] }).compileComponents();
    fixture = TestBed.createComponent(CalendarAgendaView);
  });

  it('renders one row per day that has events, omitting empty days', async () => {
    setEvents([
      { id: '1', title: 'A', start: new Date(2026, 6, 3) },
      { id: '2', title: 'B', start: new Date(2026, 6, 10) },
    ]);
    await fixture.whenStable();
    expect(query('.tls-calendar-agenda-view__day').length).toBe(2);
  });

  it('shows an empty state when the month has no events', async () => {
    setEvents([]);
    await fixture.whenStable();
    expect(query('.tls-calendar-agenda-view__day').length).toBe(0);
    expect(query('.tls-calendar-agenda-view__empty').length).toBe(1);
  });

  it('lists a multi-day event under each day it covers', async () => {
    setEvents([
      { id: '1', title: 'Conference', start: new Date(2026, 6, 20), end: new Date(2026, 6, 22) },
    ]);
    await fixture.whenStable();
    expect(query('.tls-calendar-agenda-view__day').length).toBe(3);
    expect(query('tls-calendar-event').length).toBe(3);
  });

  it('ignores events outside the active month', async () => {
    setEvents([
      { id: '1', title: 'In', start: new Date(2026, 6, 15) },
      { id: '2', title: 'Out', start: new Date(2026, 7, 15) },
    ]);
    await fixture.whenStable();
    expect(query('.tls-calendar-agenda-view__day').length).toBe(1);
  });
});

describe('CalendarAgendaView in another locale', () => {
  it('dates a day in the order the locale writes it', async () => {
    TestBed.configureTestingModule({
      imports: [CalendarAgendaView],
      providers: [{ provide: LOCALE_CONFIG, useValue: { dateFns: ru, hourCycle: 'locale' } }],
    });
    const fixture = TestBed.createComponent(CalendarAgendaView);
    fixture.componentRef.setInput('activeDate', new Date(2026, 6, 20));
    fixture.componentRef.setInput('events', [{ id: '1', title: 'A', start: new Date(2026, 6, 3) }]);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const label = element.querySelector('.tls-calendar-agenda-view__date-label');
    const weekday = element.querySelector('.tls-calendar-agenda-view__weekday');
    expect(label?.textContent?.replace(/\s+/gu, ' ').trim()).toBe('3 июл.');
    expect(weekday?.textContent?.trim()).toBe('Пятница');
  });
});
