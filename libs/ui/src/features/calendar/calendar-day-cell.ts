import { Directive, inject, input, InputSignal, InputSignalWithTransform, booleanAttribute } from '@angular/core';
import { GridCell } from '@angular/aria/grid';

/**
 * Ties a rendered grid cell to the day it draws, so a day can be found among the cells that are
 * actually in the document rather than among the ones the data says should be.
 */
@Directive({
  selector: '[tlsCalendarDayCell]',
})
export class CalendarDayCell {
  // Injections
  /** The grid's own directive for this cell, whose element takes focus. */
  public readonly gridCell = inject(GridCell);

  // Inputs
  /** The day the cell draws. */
  public readonly cellDate: InputSignal<Date> = input.required<Date>();

  /** Whether the cell is a placeholder that draws no day. */
  public readonly cellBlank: InputSignalWithTransform<boolean, unknown> = input(false, {
    transform: booleanAttribute,
  });
}
