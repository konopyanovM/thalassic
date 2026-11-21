/**
 * How a toggle group draws its options. `filled` and `tonal` join them into one
 * strip and fill the chosen ones with the group's color, solid or as a wash.
 * `segmented` sets them apart on a track and lifts the chosen one off it as a
 * pill, the look of a segmented tab strip; it reads none of the group's color.
 * `list` draws them as the rows of an inset-grouped list, with a line between
 * rows and a check at the end of the chosen one — a page of choices, opened
 * from a list of settings; meant for a vertical group, and neutral too.
 */
export type toggleGroupVariant = 'filled' | 'tonal' | 'segmented' | 'list';
