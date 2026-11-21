import { Day } from 'date-fns';
import { controlSize } from '../../../types';
import { dateTimePickerMode } from './date-time-picker.types';

export interface DateTimePickerConfig {
  mode: dateTimePickerMode;
  inline: boolean;
  placeholder: string;
  size: controlSize;
  yearsPerPage: number;
  /**
   * First day of the week (`date-fns` convention: 0 = Sunday) for every date-time picker, over
   * the app-wide `WEEK_STARTS_ON`. Unset, pickers follow that global value.
   */
  weekStartsOn?: Day;
  /**
   * Short weekday labels, Sunday-first, for every date-time picker. Unset, they are the
   * configured `date-fns` locale's own.
   */
  weekDays?: string[];
}

export const DEFAULT_DATE_TIME_PICKER_CONFIG: DateTimePickerConfig = {
  mode: 'calendar',
  inline: false,
  placeholder: '',
  size: 'md',
  yearsPerPage: 12,
};