/**
 * The `<label>` elements that name a control: those pointing at it through `for` and any
 * wrapping it, as the browser keeps them current. An element that cannot be labelled has none.
 */
export function labelsOf(element: HTMLElement): HTMLLabelElement[] {
  if (
    element instanceof HTMLInputElement ||
    element instanceof HTMLButtonElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement
  ) {
    return Array.from(element.labels ?? []);
  }

  return [];
}
