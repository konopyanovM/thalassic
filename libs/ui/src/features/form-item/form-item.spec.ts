import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form, FormField, required } from '@angular/forms/signals';
import { Checkbox } from '../form/checkbox/checkbox';
import { RadioButton } from '../form/radio-button/radio-button';
import { FileInput } from '../form/file-input/file-input';
import { Input } from '../form/input/input';
import { FormItem } from './form-item';
import { FormItemLabelAction } from './form-item-label-action.directive';
import { FormSkeleton } from './form-skeleton.directive';
import { provideFormItemConfig } from './form-item.provider';

@Component({
  imports: [FormItem],
  template: `
    <tls-form-item label="Email">
      <ng-template #labelTemplate let-label let-required="required">
        <em class="custom-label">{{ label }}{{ required ? ' (required)' : '' }}</em>
      </ng-template>
    </tls-form-item>
  `,
})
class LabelTemplateHostComponent {}

@Component({
  imports: [FormItem],
  template: `
    <tls-form-item>
      <ng-template #labelTemplate>
        <em class="custom-label">Only a template</em>
      </ng-template>
    </tls-form-item>
  `,
})
class LabelTemplateWithoutLabelHostComponent {}

@Component({
  imports: [FormItem, Input],
  template: `
    <tls-form-item label="Bio" [maxLength]="10">
      <tls-input [(value)]="text" />
    </tls-form-item>
  `,
})
class CounterHostComponent {
  text = signal('Alex');
}

@Component({
  imports: [FileInput, FormItem],
  template: `
    <tls-form-item label="Screenshots" [maxLength]="5">
      <tls-file-input [(value)]="files" multiple />
    </tls-form-item>
  `,
})
class ListCounterHostComponent {
  files = signal<File[]>([new File(['a'], 'a.png'), new File(['b'], 'b.png')]);
}

@Component({
  imports: [FormItem, Input],
  template: `
    <tls-form-item label="Password" hint="At least 8 characters">
      <tls-input [invalid]="invalid()" [touched]="true" [errors]="errors" />
    </tls-form-item>
  `,
})
class HintHostComponent {
  invalid = signal(false);
  errors = [{ kind: 'minLength', message: 'Too short' }];
}

@Component({
  imports: [FormItem, Input, Checkbox, FormField],
  template: `
    <tls-form-item label="Nickname" optionalText="(optional)">
      <tls-input [formField]="profile.nickname" />
    </tls-form-item>
    <tls-form-item label="Email" optionalText="(optional)">
      <tls-input [formField]="profile.email" />
    </tls-form-item>
    <tls-form-item label="Newsletter" optionalText="(optional)">
      <tls-checkbox [formField]="profile.newsletter" />
    </tls-form-item>
    <tls-form-item label="Theme" optionalText="(optional)">
      <tls-input [(value)]="theme" />
    </tls-form-item>
    <tls-form-item label="Search" optionalText="(optional)">
      <tls-input [(value)]="theme" />
      <tls-input [formField]="profile.nickname" />
    </tls-form-item>
  `,
})
class OptionalMarkerHostComponent {
  theme = signal('');
  profile = form(signal({ nickname: '', email: '', newsletter: false }), (path) => {
    required(path.email);
  });
}

@Component({
  imports: [FormItem, FormItemLabelAction, Input],
  template: `
    <tls-form-item label="Password">
      <a tlsFormItemLabelAction href="/forgot">Forgot password?</a>
      <tls-input />
    </tls-form-item>
    <tls-form-item label="Username">
      <tls-input />
    </tls-form-item>
  `,
})
class LabelActionHostComponent {}

@Component({
  imports: [FormItem, Input, Checkbox, FormField],
  template: `
    <tls-form-item label="Email">
      <tls-input [formField]="account.email" />
    </tls-form-item>
    <tls-form-item label="Theme">
      <tls-input [(value)]="theme" />
    </tls-form-item>
    <tls-form-item label="Newsletter">
      <tls-checkbox [formField]="account.newsletter" />
    </tls-form-item>
    <tls-form-item label="Terms">
      <tls-checkbox [formField]="account.terms" />
    </tls-form-item>
    <tls-form-item label="Nickname" [displayErrors]="false">
      <tls-input [formField]="account.nickname" />
    </tls-form-item>
  `,
})
class ReservedErrorLineHostComponent {
  theme = signal('');
  account = form(
    signal({ email: '', newsletter: false, terms: false, nickname: '' }),
    (path) => {
      required(path.terms);
    },
  );
}

@Component({
  selector: 'tls-unmarked-scope',
  imports: [FormItem, Input, FormField],
  providers: [provideFormItemConfig({ optionalText: undefined })],
  template: `
    <tls-form-item label="Nickname">
      <tls-input [formField]="profile.nickname" />
    </tls-form-item>
  `,
})
class UnmarkedScopeComponent {
  profile = form(signal({ nickname: '' }));
}

@Component({
  imports: [FormItem, Input, FormField, UnmarkedScopeComponent],
  providers: [provideFormItemConfig({ optionalText: '(optional)', reserveErrorSpace: false })],
  template: `
    <tls-form-item label="Email">
      <tls-input [formField]="profile.email" />
    </tls-form-item>
    <tls-unmarked-scope />
  `,
})
class ScopedConfigHostComponent {
  profile = form(signal({ email: '' }));
}

@Component({
  imports: [FormItem, FormSkeleton],
  template: `
    <div class="form" [tlsFormSkeleton]="pending()">
      <section>
        <tls-form-item label="Name"></tls-form-item>
      </section>
    </div>
  `,
})
class FormSkeletonHostComponent {
  readonly pending = signal(true);
}

@Component({
  imports: [FormItem, RadioButton, Input, FormField],
  template: `
    <tls-form-item group="radiogroup" label="Kind" [required]="true">
      <tls-form-item label="Bug" labelPosition="end">
        <tls-radio-button radioValue="bug" [formField]="request.kind" />
      </tls-form-item>
      <tls-form-item label="Idea" labelPosition="end">
        <tls-radio-button radioValue="idea" [formField]="request.kind" />
      </tls-form-item>
    </tls-form-item>
    <tls-form-item group label="Steps" optionalText="(optional)" [required]="false">
      <tls-input [formField]="request.step" ariaLabel="Step 1" />
    </tls-form-item>
    <tls-form-item group label="Contacts" optionalText="(optional)" [required]="true">
      <tls-input [formField]="request.step" ariaLabel="Phone" />
    </tls-form-item>
    <tls-form-item group label="Notes" optionalText="(optional)">
      <tls-input [formField]="request.step" ariaLabel="Note" />
    </tls-form-item>
  `,
})
class GroupHostComponent {
  request = form(signal({ kind: '', step: '' }), (path) => required(path.kind));
}

describe('FormItem', () => {
  let component: FormItem;
  let fixture: ComponentFixture<FormItem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormItem],
    }).compileComponents();

    fixture = TestBed.createComponent(FormItem);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should draw the items beneath a form skeleton as skeletons, and make the form inert, until it is turned off', () => {
    const hostFixture = TestBed.createComponent(FormSkeletonHostComponent);
    hostFixture.detectChanges();
    const form: HTMLElement = hostFixture.nativeElement.querySelector('.form');
    const item: HTMLElement = hostFixture.nativeElement.querySelector('tls-form-item');

    expect(item.classList).toContain('tls-form-item--skeleton');
    expect(form.hasAttribute('inert')).toBe(true);

    hostFixture.componentInstance.pending.set(false);
    hostFixture.detectChanges();

    expect(item.classList).not.toContain('tls-form-item--skeleton');
    expect(form.hasAttribute('inert')).toBe(false);
  });

  it('should mark the item whose control is drawn as a skeleton', () => {
    expect(fixture.nativeElement.classList).not.toContain('tls-form-item--skeleton');

    fixture.componentRef.setInput('skeleton', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.classList).toContain('tls-form-item--skeleton');
  });

  describe('character counter', () => {
    it('should render the current length against the budget', async () => {
      const counterFixture = TestBed.createComponent(CounterHostComponent);
      counterFixture.detectChanges();
      await counterFixture.whenStable();

      const counter: HTMLElement = counterFixture.nativeElement.querySelector('.form-item-counter');
      expect(counter).not.toBeNull();
      expect(counter.textContent).toBe('4/10');
      expect(counter.classList).not.toContain('form-item-counter--over');
    });

    it('should track the value as it changes and mark the overflow', async () => {
      const counterFixture = TestBed.createComponent(CounterHostComponent);
      counterFixture.componentInstance.text.set('Alex Petrov');
      counterFixture.detectChanges();
      await counterFixture.whenStable();

      const counter: HTMLElement = counterFixture.nativeElement.querySelector('.form-item-counter');
      expect(counter.textContent).toBe('11/10');
      expect(counter.classList).toContain('form-item-counter--over');
    });

    it('should count the items of a list value', async () => {
      const counterFixture = TestBed.createComponent(ListCounterHostComponent);
      counterFixture.detectChanges();
      await counterFixture.whenStable();

      const counter: HTMLElement = counterFixture.nativeElement.querySelector('.form-item-counter');
      expect(counter.textContent).toBe('2/5');
    });

    it('should render no counter without a budget', () => {
      expect(fixture.nativeElement.querySelector('.form-item-counter')).toBeNull();
    });
  });

  describe('hint', () => {
    it('should render the hint and describe the control with it', async () => {
      const hintFixture = TestBed.createComponent(HintHostComponent);
      hintFixture.detectChanges();
      await hintFixture.whenStable();

      const hint: HTMLElement = hintFixture.nativeElement.querySelector('.form-item-hint');
      const inputElement: HTMLInputElement = hintFixture.nativeElement.querySelector('input');
      expect(hint.textContent).toBe('At least 8 characters');
      expect(inputElement.getAttribute('aria-describedby')).toBe(hint.id);
    });

    it('should mark the item as carrying a hint only when one is set', async () => {
      const hintFixture = TestBed.createComponent(HintHostComponent);
      await hintFixture.whenStable();
      const item: HTMLElement = hintFixture.nativeElement.querySelector('tls-form-item');

      expect(item.classList).toContain('tls-form-item--has-hint');
      expect(fixture.nativeElement.classList).not.toContain('tls-form-item--has-hint');
    });

    it('should keep the hint mark while an error takes the hint\'s place', async () => {
      const hintFixture = TestBed.createComponent(HintHostComponent);
      hintFixture.componentInstance.invalid.set(true);
      await hintFixture.whenStable();
      const item: HTMLElement = hintFixture.nativeElement.querySelector('tls-form-item');

      expect(hintFixture.nativeElement.querySelector('.form-item-hint')).toBeNull();
      expect(item.classList).toContain('tls-form-item--has-hint');
    });

    it('should give way to a displayed error', async () => {
      const hintFixture = TestBed.createComponent(HintHostComponent);
      hintFixture.componentInstance.invalid.set(true);
      hintFixture.detectChanges();
      await hintFixture.whenStable();

      const error: HTMLElement = hintFixture.nativeElement.querySelector('.form-item-error__text');
      const inputElement: HTMLInputElement = hintFixture.nativeElement.querySelector('input');
      expect(hintFixture.nativeElement.querySelector('.form-item-hint')).toBeNull();
      expect(error.textContent?.trim()).toBe('Too short');
      expect(inputElement.getAttribute('aria-describedby')).toBe(error.id);
    });
  });

  describe('optional marker', () => {
    it('should mark only form fields that may be skipped, never a required field, a toggle or a plain value', async () => {
      const markerFixture = TestBed.createComponent(OptionalMarkerHostComponent);
      markerFixture.detectChanges();
      await markerFixture.whenStable();

      const element: HTMLElement = markerFixture.nativeElement;
      const marked = Array.from(element.querySelectorAll('.form-item-label'))
        .filter((label) => label.querySelector('.form-item-label__optional'))
        .map((label) => label.querySelector('.form-item-label__text')?.textContent?.trim());

      expect(marked).toEqual(['Nickname']);
    });
  });

  describe('group', () => {
    it('should name the group by its label and leave each control inside labelled by its own item', async () => {
      const groupFixture = TestBed.createComponent(GroupHostComponent);
      groupFixture.detectChanges();
      await groupFixture.whenStable();

      const group: HTMLElement = groupFixture.nativeElement.querySelector('tls-form-item');
      const groupLabel = group.querySelector(':scope > .form-item-main > .form-item-label');
      const radios = Array.from<HTMLInputElement>(group.querySelectorAll('input[type="radio"]'));
      const optionLabelIds = Array.from(
        group.querySelectorAll('.form-item-control tls-form-item label.form-item-label'),
      ).map((label) => label.id);

      expect(group.getAttribute('role')).toBe('radiogroup');
      expect(group.getAttribute('aria-required')).toBe('true');
      expect(group.getAttribute('aria-labelledby')).toBe(groupLabel?.id);
      expect(group.classList).toContain('tls-form-item--group');
      // Names the group, not a control, so it is no <label>.
      expect(groupLabel?.tagName).toBe('DIV');
      expect(radios.map((radio) => radio.getAttribute('aria-labelledby'))).toEqual(optionLabelIds);
    });

    it('should take no error from a control inside it, which reports its own', async () => {
      const groupFixture = TestBed.createComponent(GroupHostComponent);
      groupFixture.componentInstance.request.kind().markAsTouched();
      groupFixture.detectChanges();
      await groupFixture.whenStable();

      const group: HTMLElement = groupFixture.nativeElement.querySelector('tls-form-item');
      const option = group.querySelector('.form-item-control tls-form-item');

      // The unanswered required choice is reported by the option's own item.
      expect(option?.classList).toContain('tls-form-item--invalid');
      expect(group.classList).not.toContain('tls-form-item--invalid');
      expect(group.querySelector(':scope > .form-item-footer')).toBeNull();
    });

    it('should take a bare group attribute as a plain group', async () => {
      const groupFixture = TestBed.createComponent(GroupHostComponent);
      groupFixture.detectChanges();
      await groupFixture.whenStable();

      const steps: HTMLElement = groupFixture.nativeElement.querySelectorAll('tls-form-item')[3];

      expect(steps.getAttribute('role')).toBe('group');
      // A plain group cannot state that it is required, even when it is.
      expect(groupFixture.nativeElement.querySelectorAll('tls-form-item')[4].hasAttribute('aria-required')).toBe(false);
    });

    it('should mark a group from its required input rather than from a control inside it', async () => {
      const groupFixture = TestBed.createComponent(GroupHostComponent);
      groupFixture.detectChanges();
      await groupFixture.whenStable();

      const groups = Array.from<HTMLElement>(
        groupFixture.nativeElement.querySelectorAll('tls-form-item.tls-form-item--group'),
      );
      const markers = groups.map((group) => {
        const label = group.querySelector(':scope > .form-item-main > .form-item-label');
        if (!label) return null;
        if (label.querySelector('.form-item-label__required')) return 'required';
        if (label.querySelector('.form-item-label__optional')) return 'optional';
        return 'none';
      });

      // Kind and Contacts: must be answered; Steps: may be skipped; Notes: unset.
      expect(markers).toEqual(['required', 'optional', 'required', 'none']);
    });
  });

  describe('label action', () => {
    it('should draw the action beside the label, outside it and after the control in focus order', async () => {
      const actionFixture = TestBed.createComponent(LabelActionHostComponent);
      actionFixture.detectChanges();
      await actionFixture.whenStable();

      const [withAction, withoutAction] = Array.from<HTMLElement>(
        actionFixture.nativeElement.querySelectorAll('tls-form-item'),
      );
      const main = withAction.querySelector('.form-item-main');
      const action = withAction.querySelector('[tlsFormItemLabelAction]');
      const control = withAction.querySelector('.form-item-control');

      expect(main?.classList.contains('form-item-main--label-action')).toBe(true);
      expect(action?.closest('.form-item-label-action')).not.toBeNull();
      // Kept out of the label, so it is no part of the control's accessible name.
      expect(action?.closest('label')).toBeNull();
      expect(control?.contains(action ?? null)).toBe(false);
      // Reached by focus only once the field has been.
      expect(Boolean(control && action && control.compareDocumentPosition(action) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
      expect(withoutAction.querySelector('.form-item-main--label-action')).toBeNull();
      expect(withoutAction.querySelector('.form-item-label-action')).toBeNull();
    });
  });

  describe('reserved error line', () => {
    it('should hold a line open only beneath a control that can display an error', async () => {
      const reservedFixture = TestBed.createComponent(ReservedErrorLineHostComponent);
      reservedFixture.detectChanges();
      await reservedFixture.whenStable();

      const element: HTMLElement = reservedFixture.nativeElement;
      const reserved = Array.from(element.querySelectorAll('tls-form-item'))
        .filter((item) => item.querySelector('.form-item-footer'))
        .map((item) => item.querySelector('.form-item-label__text')?.textContent?.trim());

      // A plain value is a setting, an optional toggle always holds an answer, and an item
      // that displays no errors has none to make room for.
      expect(reserved).toEqual(['Email', 'Terms']);
      expect(element.querySelectorAll('.tls-form-item--error-space-reserved').length).toBe(2);
    });
  });

  describe('scoped config', () => {
    it('should layer each override on the config of the scope around it', async () => {
      const scopedFixture = TestBed.createComponent(ScopedConfigHostComponent);
      scopedFixture.detectChanges();
      await scopedFixture.whenStable();

      const element: HTMLElement = scopedFixture.nativeElement;
      const marked = Array.from(element.querySelectorAll('.form-item-label'))
        .filter((label) => label.querySelector('.form-item-label__optional'))
        .map((label) => label.querySelector('.form-item-label__text')?.textContent?.trim());

      expect(marked).toEqual(['Email']);
      // The inner scope leaves the reserved error space alone, so it keeps the outer value.
      expect(element.querySelector('.form-item-footer')).toBeNull();
    });
  });

  describe('custom label content', () => {
    it('should render the template inside the managed label element', async () => {
      const templateFixture = TestBed.createComponent(LabelTemplateHostComponent);
      templateFixture.detectChanges();
      await templateFixture.whenStable();

      const label: HTMLLabelElement = templateFixture.nativeElement.querySelector('.form-item-label');
      expect(label).not.toBeNull();
      expect(label.querySelector('.custom-label')?.textContent).toContain('Email');
      expect(label.querySelector('.form-item-label__text')).toBeNull();
    });

    it('should render the label element when only a template is provided', async () => {
      const templateFixture = TestBed.createComponent(LabelTemplateWithoutLabelHostComponent);
      templateFixture.detectChanges();
      await templateFixture.whenStable();

      const label: HTMLLabelElement = templateFixture.nativeElement.querySelector('.form-item-label');
      expect(label).not.toBeNull();
      expect(label.textContent).toContain('Only a template');
    });
  });
});
