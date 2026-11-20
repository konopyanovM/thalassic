import { formItemGroup } from './form-item.types';

/**
 * Reads the `group` input of a form item: the bare attribute or `true` asks for a plain group,
 * a role names itself, and anything else leaves the item naming a single control.
 *
 * @example
 * toFormItemGroup('')           // 'group' — <tls-form-item group>
 * toFormItemGroup(true)         // 'group'
 * toFormItemGroup('radiogroup') // 'radiogroup'
 * toFormItemGroup(false)        // null
 * toFormItemGroup(undefined)    // null
 */
export function toFormItemGroup(
  value: formItemGroup | '' | boolean | null | undefined,
): formItemGroup | null {
  if (value === '' || value === true) return 'group';
  if (value === 'group' || value === 'radiogroup') return value;

  return null;
}
