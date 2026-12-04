import { Type } from '@angular/core';

/** One control a video player zone draws. */
export interface VideoZoneControl {
  /**
   * The control's place in the zone as configured. It stays the same while
   * controls around it come and go with what they have to offer, so a control
   * that stays is kept rather than built again.
   */
  key: number;
  /** The component drawn for the control. */
  component: Type<unknown>;
}
