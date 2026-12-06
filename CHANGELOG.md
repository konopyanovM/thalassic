## 22.29.0 (2026-12-06)

### 🚀 Features

- **skeleton:** pulse the fill instead of sweeping a band across it ([72d318e](https://github.com/konopyanovM/thalassic/commit/72d318e))
- **tabs:** let a segmented strip round its ends into a pill ([5b1b395](https://github.com/konopyanovM/thalassic/commit/5b1b395))
- **ui:** count a list value's items in the form item counter, and take pasted files with tlsFilePasteTarget ([cc33ec1](https://github.com/konopyanovM/thalassic/commit/cc33ec1))
- **ui/calendar:** collapse a month to one week and draw only its own days ([89d7711](https://github.com/konopyanovM/thalassic/commit/89d7711))
- **ui/calendar:** replace hidden outside days with a run of weeks that carries on across months ([16e2230](https://github.com/konopyanovM/thalassic/commit/16e2230))
- **ui/calendar:** page a run of weeks by a swipe, as a month ([2477aaa](https://github.com/konopyanovM/thalassic/commit/2477aaa))
- **ui/calendar:** set back days outside the month a run starts from ([d859d02](https://github.com/konopyanovM/thalassic/commit/d859d02))
- **ui/popover:** open as a bottom sheet at or below the sheet breakpoint when asked ([dd52345](https://github.com/konopyanovM/thalassic/commit/dd52345))
- **ui/tabs:** sticky header, lazy tab content and a query-sync navigation marker ([79342ab](https://github.com/konopyanovM/thalassic/commit/79342ab))

### 🩹 Fixes

- **ui/calendar:** hold the rows at their resting height while a dense month pages ([00f1935](https://github.com/konopyanovM/thalassic/commit/00f1935))
- **ui/popover:** take focus as a sheet even when asked to keep it on its owner ([032df7e](https://github.com/konopyanovM/thalassic/commit/032df7e))
- **ui/tabs:** hold only a leading strip, read it again on resize, and take a lazy template from the tab's own content ([9268446](https://github.com/konopyanovM/thalassic/commit/9268446))

### ❤️ Thank You

- konopyanov

## 22.28.2 (2026-12-05)

### 🚀 Features

- **media-player:** glide the playhead frame by frame during playback ([f6b314d](https://github.com/konopyanovM/thalassic/commit/f6b314d))
- **media-player:** show the mute button alone on touch devices ([268dda5](https://github.com/konopyanovM/thalassic/commit/268dda5))
- **media-player:** thicken the seek track when reached for and give it a full touch target ([7d00e54](https://github.com/konopyanovM/thalassic/commit/7d00e54))
- **themes/media-player:** wash the whole volume control on hover ([bf9f9c0](https://github.com/konopyanovM/thalassic/commit/bf9f9c0))
- **video-player:** take a second layout at or below a compact breakpoint ([7c63ae7](https://github.com/konopyanovM/thalassic/commit/7c63ae7))
- **video-player:** arrange the compact layout as phone players do, with play in the centre and a thumb on the edge track ([b357032](https://github.com/konopyanovM/thalassic/commit/b357032))
- **video-player:** let footage of nearly the frame's shape fill it instead of leaving hairline bars ([ccd86ca](https://github.com/konopyanovM/thalassic/commit/ccd86ca))

### 🩹 Fixes

- **overlay:** close an anchored panel when its trigger scrolls out of view and keep list scrolling off the page ([f76f07d](https://github.com/konopyanovM/thalassic/commit/f76f07d))
- **themes/media-player:** draw the play glyph at the size of the other controls ([73eb8b0](https://github.com/konopyanovM/thalassic/commit/73eb8b0))
- **ui/button:** keep a link button's href in step with its router link ([48e72c5](https://github.com/konopyanovM/thalassic/commit/48e72c5))
- **video-player:** draw the poster once, leaving the media element without one of its own ([2ddccc7](https://github.com/konopyanovM/thalassic/commit/2ddccc7))
- **video-player:** hide the controls during playback whatever started it, as players do ([e7e775f](https://github.com/konopyanovM/thalassic/commit/e7e775f))
- **video-player:** keep the retry button, the shortcuts and the poster's framing right in the compact layout ([2533206](https://github.com/konopyanovM/thalassic/commit/2533206))

### ❤️ Thank You

- konopyanov

## 22.28.1 (2026-11-30)

### 🚀 Features

- **form-control-group:** add a floating mode that frosts the field over content scrolling beneath it ([682a723](https://github.com/konopyanovM/thalassic/commit/682a723))
- **video-player:** draw the poster as an image until playback shows a frame, with fit and controls transition hooks ([545d238](https://github.com/konopyanovM/thalassic/commit/545d238))

### 🩹 Fixes

- **media-player:** give the poster way to the first frame shown, seeks included, and reset on a new source ([77f7caa](https://github.com/konopyanovM/thalassic/commit/77f7caa))
- **thalassic:** compile the app against the es2022 lib ([9a768e8](https://github.com/konopyanovM/thalassic/commit/9a768e8))

### ❤️ Thank You

- konopyanov

## 22.28.0 (2026-11-29)

### 🚀 Features

- **chip:** answer hover and press with a state layer ([846c9cc](https://github.com/konopyanovM/thalassic/commit/846c9cc))
- **chip:** let a chip be removed from its own button ([d38114c](https://github.com/konopyanovM/thalassic/commit/d38114c))
- **select:** add a plain variant for in-place fields ([542eaca](https://github.com/konopyanovM/thalassic/commit/542eaca))
- **themes:** make fields borderless with a keyboard-only focus ring, roomier insets and touch-sized text ([5e65ac1](https://github.com/konopyanovM/thalassic/commit/5e65ac1))
- **themes:** draw a compact calendar day's press and hover on its number's circle ([6047e25](https://github.com/konopyanovM/thalassic/commit/6047e25))
- **themes:** let a vertical toggle group's options grow with their content ([c2607c1](https://github.com/konopyanovM/thalassic/commit/c2607c1))
- **themes:** make danger a configurable palette and colour role ([3917538](https://github.com/konopyanovM/thalassic/commit/3917538))
- **toast:** draw the toast as a neutral card and anchor it per breakpoint ([771e856](https://github.com/konopyanovM/thalassic/commit/771e856))
- **toast:** give a toast with an action its own auto-dismiss delay ([b87652f](https://github.com/konopyanovM/thalassic/commit/b87652f))
- **toggle-group:** round a group's ends into a pill ([cf535a8](https://github.com/konopyanovM/thalassic/commit/cf535a8))
- **ui:** let a form item name a group of controls ([3cc1147](https://github.com/konopyanovM/thalassic/commit/3cc1147))
- **ui:** let a calendar limit the days it can pick and a picker field carry its form wiring ([0c8a1e9](https://github.com/konopyanovM/thalassic/commit/0c8a1e9))
- **ui:** give sheets one surface, gutter and backdrop, and let drawers use the dialog parts ([743688c](https://github.com/konopyanovM/thalassic/commit/743688c))
- **ui:** let a calendar take its header from a template ([c6843ca](https://github.com/konopyanovM/thalassic/commit/c6843ca))
- **ui:** name weekday headers in the configured locale ([1777c60](https://github.com/konopyanovM/thalassic/commit/1777c60))
- **ui:** name standalone months and weekdays in their standalone form, capitalized ([15b42c7](https://github.com/konopyanovM/thalassic/commit/15b42c7))
- **ui:** order dates as the locale writes them ([2cbc710](https://github.com/konopyanovM/thalassic/commit/2cbc710))
- **ui:** add a list variant to the toggle group for a page of choices ([eeeef71](https://github.com/konopyanovM/thalassic/commit/eeeef71))
- **ui:** let a select or multi-select open its list as a bottom sheet on a small screen ([507b29e](https://github.com/konopyanovM/thalassic/commit/507b29e))
- **ui:** let the month calendar follow the finger while paging ([4e384ca](https://github.com/konopyanovM/thalassic/commit/4e384ca))
- **ui:** settle the month calendar on the shared drag motion ([8eaa51c](https://github.com/konopyanovM/thalassic/commit/8eaa51c))
- **ui:** draw a skeleton in an image's box until its picture is ready ([fe6a921](https://github.com/konopyanovM/thalassic/commit/fe6a921))
- **ui/calendar:** select a day, mark days by shape, and fit the month to its height ([dbd5814](https://github.com/konopyanovM/thalassic/commit/dbd5814))

### 🩹 Fixes

- **themes:** give a segment under the pointer the controls' own hover wash ([7500f9e](https://github.com/konopyanovM/thalassic/commit/7500f9e))
- **themes:** give a menu shown as a sheet the surface every sheet shares ([4e0ba1b](https://github.com/konopyanovM/thalassic/commit/4e0ba1b))
- **themes:** sweep skeletons only at the full motion level ([27266d9](https://github.com/konopyanovM/thalassic/commit/27266d9))
- **themes:** leave a step faster than entering and gate the remaining motion ([b16abd9](https://github.com/konopyanovM/thalassic/commit/b16abd9))
- **ui:** let panels follow their field when a dialog or sheet body scrolls ([de89fea](https://github.com/konopyanovM/thalassic/commit/de89fea))

### ❤️ Thank You

- konopyanov

## 22.27.0 (2026-11-15)

### 🚀 Features

- **themes:** size control corners and button padding from the control height ([df85a54](https://github.com/konopyanovM/thalassic/commit/df85a54))
- **themes:** set grouped list rows at body weight, taller on touch ([bfdd126](https://github.com/konopyanovM/thalassic/commit/bfdd126))
- **themes:** give the switch one handle size, a settling slide and a press stretch ([d52d14f](https://github.com/konopyanovM/thalassic/commit/d52d14f))
- **themes:** float every overlay on one shared shadow ([abbd8e1](https://github.com/konopyanovM/thalassic/commit/abbd8e1))
- **themes:** lift overlays one tone above panels in dark mode ([73efc6b](https://github.com/konopyanovM/thalassic/commit/73efc6b))
- **toggle-group:** add a segmented variant drawn as a track and pill ([9bf4545](https://github.com/konopyanovM/thalassic/commit/9bf4545))
- **ui:** share one travelling selection mark across toggle groups and tabs ([3e230f3](https://github.com/konopyanovM/thalassic/commit/3e230f3))
- **ui:** let a skeleton stand in for a line of text ([6010e70](https://github.com/konopyanovM/thalassic/commit/6010e70))
- **ui:** draw a form item's control as a placeholder while loading and let a skeleton wrap content ([a87a596](https://github.com/konopyanovM/thalassic/commit/a87a596))
- **ui:** draw a whole form as a skeleton from one binding ([8e1f314](https://github.com/konopyanovM/thalassic/commit/8e1f314))
- **ui:** settle the drawer and menu sheets on the velocity spring and fix the drag edge cases it exposed ([9143479](https://github.com/konopyanovM/thalassic/commit/9143479))
- **ui:** answer selection controls with a pressed state instead of ink ([1748718](https://github.com/konopyanovM/thalassic/commit/1748718))
- **ui/button:** add a rounded default to the button config ([f8f9261](https://github.com/konopyanovM/thalassic/commit/f8f9261))
- **ui/file-input:** accept a projected trigger and size the control by it ([0f1f0de](https://github.com/konopyanovM/thalassic/commit/0f1f0de))
- **ui/form:** flag an untouched field only once its form is submitted, and tell signal forms when a control is left ([633bc21](https://github.com/konopyanovM/thalassic/commit/633bc21))
- **ui/form-item:** add a label action and reserve the error line only beneath a control that can show an error ([af0dda2](https://github.com/konopyanovM/thalassic/commit/af0dda2))
- **ui/sheet:** settle on a velocity spring, hold a sheet caught mid-settle, stretch past both ends and clear the top inset ([b80fc5d](https://github.com/konopyanovM/thalassic/commit/b80fc5d))

### 🩹 Fixes

- **themes:** reach the ripple ink to the outer edge of a bordered button ([58eeee3](https://github.com/konopyanovM/thalassic/commit/58eeee3))
- **themes:** hold a busy control's fill through hover and press ([8bfcb98](https://github.com/konopyanovM/thalassic/commit/8bfcb98))
- **themes:** tell a disabled field from a live one on a raised dark surface ([76e7596](https://github.com/konopyanovM/thalassic/commit/76e7596))
- **themes:** give a text skeleton its font's baseline ([c798580](https://github.com/konopyanovM/thalassic/commit/c798580))
- **themes:** size a skeleton to an inline control it wraps, not to its line ([868ef00](https://github.com/konopyanovM/thalassic/commit/868ef00))
- **themes:** seat a segmented tab pill 4px inside its track so the corners nest ([47876d2](https://github.com/konopyanovM/thalassic/commit/47876d2))
- **ui:** mark the selected option with a check and highlight the active one with a wash ([14b5c7d](https://github.com/konopyanovM/thalassic/commit/14b5c7d))
- **ui:** declare each component's block class statically so a control styled before its bindings has nothing to fade in from ([2ee739a](https://github.com/konopyanovM/thalassic/commit/2ee739a))
- **ui/calendar:** repair the peek fade, wash event chips and lift dark outside days ([b070ff4](https://github.com/konopyanovM/thalassic/commit/b070ff4))
- **ui/form:** keep a label action after its control in focus order and a submission against a rebuilt field ([07c9e65](https://github.com/konopyanovM/thalassic/commit/07c9e65))
- **ui/menu:** move focus into a menu, hand it back on close, and announce it on a button's inner control ([a26f156](https://github.com/konopyanovM/thalassic/commit/a26f156))
- **ui/menu:** close before an item's action and on tab, and announce a menu on a picker field's inner trigger ([51d6444](https://github.com/konopyanovM/thalassic/commit/51d6444))
- **ui/ripple:** keep struck ink through travel and hold a quick tap's ink before it fades ([495aa3b](https://github.com/konopyanovM/thalassic/commit/495aa3b))

### ❤️ Thank You

- konopyanov

## 22.26.0 (2026-11-08)

### 🚀 Features

- **form-item:** mark only skippable form fields optional and add provideFormItemConfig ([6a0b552](https://github.com/konopyanovM/thalassic/commit/6a0b552))
- **themes:** lower the dark surface ladder to a near-black page ([0620a5b](https://github.com/konopyanovM/thalassic/commit/0620a5b))

### 🩹 Fixes

- **themes:** let a loader take its ink from an ancestor ([5736baa](https://github.com/konopyanovM/thalassic/commit/5736baa))
- **themes/dialog:** keep a full dialog's content clear of the safe-area insets ([7702b5f](https://github.com/konopyanovM/thalassic/commit/7702b5f))

### ❤️ Thank You

- konopyanov

## 22.25.0 (2026-11-06)

### 🚀 Features

- **core:** tap a provided haptics hook as pulls and swipes arm and read typed numbers as text so either decimal separator works ([c9e4bcc](https://github.com/konopyanovM/thalassic/commit/c9e4bcc))
- **core:** measure a container against the breakpoints from code ([735789a](https://github.com/konopyanovM/thalassic/commit/735789a))
- **themes:** keep label-only chips off the touch scale and size options and close buttons from it ([a720da6](https://github.com/konopyanovM/thalassic/commit/a720da6))
- **themes:** slide bottom sheets in at the slower pace of a large surface ([10b7494](https://github.com/konopyanovM/thalassic/commit/10b7494))
- **ui:** make touch-target expansion opt-in and add enlarge touch controls option ([b833359](https://github.com/konopyanovM/thalassic/commit/b833359))
- **ui:** let the button config draw icon-only buttons as circles ([6cee724](https://github.com/konopyanovM/thalassic/commit/6cee724))
- **ui:** add a grouped tab-header variant whose rows ink edge to edge ([e8d8e87](https://github.com/konopyanovM/thalassic/commit/e8d8e87))
- **ui:** set a badge inline as a standalone count ([507224b](https://github.com/konopyanovM/thalassic/commit/507224b))
- **ui:** report a page that failed to arrive in the infinite scroll ([1699943](https://github.com/konopyanovM/thalassic/commit/1699943))

### 🩹 Fixes

- **themes:** keep rounded chips a pill at any rendered height ([cdcd572](https://github.com/konopyanovM/thalassic/commit/cdcd572))
- **themes:** centre a spread form item's control against its label and hint ([97d88b0](https://github.com/konopyanovM/thalassic/commit/97d88b0))
- **ui:** fade a modal's backdrop out with it and show tooltips only for keyboard focus ([2dab22d](https://github.com/konopyanovM/thalassic/commit/2dab22d))

### ❤️ Thank You

- konopyanov

## 22.24.0 (2026-11-04)

### 🚀 Features

- **themes:** set labels in medium, field values in regular, and add a caption variant ([036af47](https://github.com/konopyanovM/thalassic/commit/036af47))
- **ui:** wait out scrolls before inking a touch, hold the ink while pressed, and ink every tappable control ([c3ab5d8](https://github.com/konopyanovM/thalassic/commit/c3ab5d8))
- **ui:** ink a stretched link across the row its hit area covers ([805b273](https://github.com/konopyanovM/thalassic/commit/805b273))
- **ui:** ink calendar parts, toggle-group options and fab-menu items ([56670d0](https://github.com/konopyanovM/thalassic/commit/56670d0))

### 🩹 Fixes

- **core:** stop ios safari fading disabled fields on its own, and give the date field an end icon ([b3defc8](https://github.com/konopyanovM/thalassic/commit/b3defc8))
- **themes:** let unavailable buttons recede like fields, step filled feedback away from its label, and raise elevated buttons in dark mode ([8403532](https://github.com/konopyanovM/thalassic/commit/8403532))
- **themes:** centre icon-only glyphs and lay unavailable floating buttons flat ([b392908](https://github.com/konopyanovM/thalassic/commit/b392908))
- **ui:** settle field states, quiet disabled fields and open field panels from the field's frame ([fc6ac81](https://github.com/konopyanovM/thalassic/commit/fc6ac81))
- **ui:** let a press outside a select land where it was aimed and keep option presses from taking focus ([c5aeece](https://github.com/konopyanovM/thalassic/commit/c5aeece))
- **ui:** let a press outside the date picker and color input land where it was aimed ([d9a1766](https://github.com/konopyanovM/thalassic/commit/d9a1766))
- **ui:** flip an overlay to the opposite side before recentring it ([f2984ea](https://github.com/konopyanovM/thalassic/commit/f2984ea))

### ❤️ Thank You

- konopyanov

## 22.23.0 (2026-11-02)

### 🚀 Features

- **core:** apply the heading family to display and headline variants ([599347c](https://github.com/konopyanovM/thalassic/commit/599347c))

### 🩹 Fixes

- **theme:** surface raised was added in scope derived declarations ([cec5e92](https://github.com/konopyanovM/thalassic/commit/cec5e92))

### ❤️ Thank You

- konopyanov

## 22.22.0 (2026-11-01)

### 🚀 Features

- **core:** paging-gesture helpers, with the carousel built on them ([46e0ab6](https://github.com/konopyanovM/thalassic/commit/46e0ab6))
- **core:** 2xs and xs breakpoints for phones ([1a509aa](https://github.com/konopyanovM/thalassic/commit/1a509aa))
- **core:** relative time pipe ([43eb41b](https://github.com/konopyanovM/thalassic/commit/43eb41b))
- **front:** preload route chunks in the background after startup ([1f00922](https://github.com/konopyanovM/thalassic/commit/1f00922))
- **thalassic:** material 3 theme generator, with theme surfaces read from the neutral palettes ([ec3a161](https://github.com/konopyanovM/thalassic/commit/ec3a161))
- **themes:** configurable palettes, with sass and css theme exports in the generator ([f6cda5e](https://github.com/konopyanovM/thalassic/commit/f6cda5e))
- **themes:** configurable role tones, editable per mode in the theme generator ([2533ec0](https://github.com/konopyanovM/thalassic/commit/2533ec0))
- **themes:** outlined edge as a steady translucent tint of the label colour ([d769911](https://github.com/konopyanovM/thalassic/commit/d769911))
- **themes:** retune the type scale, make font families configurable, soften light-mode shadows ([364a2f1](https://github.com/konopyanovM/thalassic/commit/364a2f1))
- **themes/progress:** let a bar set how a change of value travels ([192d39f](https://github.com/konopyanovM/thalassic/commit/192d39f))
- **ui:** form-item hint wired to aria-describedby, autocomplete on input and password ([037d9a0](https://github.com/konopyanovM/thalassic/commit/037d9a0))
- **ui:** panelClass on sheet, menu, dialog, drawer and confirm ([cae4d45](https://github.com/konopyanovM/thalassic/commit/cae4d45))
- **ui:** variant input on fab-menu, filled by default ([40eeba5](https://github.com/konopyanovM/thalassic/commit/40eeba5))
- **ui:** button control fills the width its host is given ([8fb2c1e](https://github.com/konopyanovM/thalassic/commit/8fb2c1e))
- **ui:** popover viewport margin and shrink-to-fit ([55fc865](https://github.com/konopyanovM/thalassic/commit/55fc865))
- **ui:** sheet body fades in and out instead of sliding by the safe-area inset ([acbb4e0](https://github.com/konopyanovM/thalassic/commit/acbb4e0))
- **ui:** option groups for select, multi-select and autocomplete ([9299bbe](https://github.com/konopyanovM/thalassic/commit/9299bbe))
- **ui:** let breadcrumb items mark which crumb gives way on a single line ([eff4790](https://github.com/konopyanovM/thalassic/commit/eff4790))
- **ui:** let breadcrumb separators carry a transition name of their own ([b4d52a2](https://github.com/konopyanovM/thalassic/commit/b4d52a2))
- **ui:** let tabs move focus to a tab by value ([a0918f8](https://github.com/konopyanovM/thalassic/commit/a0918f8))
- **ui,themes:** busy button state, raised dark field token, and tools-only imports in table and infinite scroll ([590a9c0](https://github.com/konopyanovM/thalassic/commit/590a9c0))
- **ui/calendar:** peek weeks that fade out above and below the month grid ([dd64074](https://github.com/konopyanovM/thalassic/commit/dd64074))
- **ui/odometer:** show caller-written text and let a change swap in place ([4dc25ef](https://github.com/konopyanovM/thalassic/commit/4dc25ef))

### 🩹 Fixes

- tls-sheet background color changed ([7f3395e](https://github.com/konopyanovM/thalassic/commit/7f3395e))
- **core:** write pull travel onto marked descendants so safari follows the drag ([de5261c](https://github.com/konopyanovM/thalassic/commit/de5261c))
- **themes:** quiet the outlined variant border at rest ([50d2060](https://github.com/konopyanovM/thalassic/commit/50d2060))
- **themes:** gate hover states on pointers that can hover ([5d7aab3](https://github.com/konopyanovM/thalassic/commit/5d7aab3))
- **themes:** lift raised and floating surfaces above the page in dark mode ([fe9873f](https://github.com/konopyanovM/thalassic/commit/fe9873f))
- **themes/button:** quiet an unavailable text or outlined button instead of filling it ([9437761](https://github.com/konopyanovM/thalassic/commit/9437761))
- **ui:** open the date picker on the selected date and reset its view on every open ([c823681](https://github.com/konopyanovM/thalassic/commit/c823681))
- **ui/drawer:** stop a dismissal drag let go short from replaying the entrance ([0d6d905](https://github.com/konopyanovM/thalassic/commit/0d6d905))
- **ui/toggle-button:** focus the host, which is the button itself ([21d8afc](https://github.com/konopyanovM/thalassic/commit/21d8afc))

### 🔥 Performance

- register per-frame drag properties as non-inheriting ([3a6db18](https://github.com/konopyanovM/thalassic/commit/3a6db18))
- **themes:** run the toast countdown on scale instead of width ([2c560bc](https://github.com/konopyanovM/thalassic/commit/2c560bc))
- **ui:** bind ripple and tooltip pointer moves only while they are in use ([a35db18](https://github.com/konopyanovM/thalassic/commit/a35db18))
- **ui:** rebuild calendar grids only when the day changes ([15e4f51](https://github.com/konopyanovM/thalassic/commit/15e4f51))

### ❤️ Thank You

- konopyanov

## 22.21.0 (2026-09-27)

### 🚀 Features

- added image preview ([a51feec](https://github.com/konopyanovM/thalassic/commit/a51feec))
- added size and nowrap options to breadcrumb component ([2166ab9](https://github.com/konopyanovM/thalassic/commit/2166ab9))
- ripple directive added ([7d13443](https://github.com/konopyanovM/thalassic/commit/7d13443))
- added max length for textarea and variant plain for input number ([697b140](https://github.com/konopyanovM/thalassic/commit/697b140))
- added autosize to input and edge pull directive ([3e0acd3](https://github.com/konopyanovM/thalassic/commit/3e0acd3))
- **calendar:** continuous month-scroll animation and swipe navigation ([016799e](https://github.com/konopyanovM/thalassic/commit/016799e))
- **core:** min refreshing hold and release-animation fixes for pull to refresh ([addc1bc](https://github.com/konopyanovM/thalassic/commit/addc1bc))
- **core/edge-pull:** hold a committed pull until settled ([cc10e19](https://github.com/konopyanovM/thalassic/commit/cc10e19))
- **themes:** added form control addon button support ([6e3e423](https://github.com/konopyanovM/thalassic/commit/6e3e423))
- **themes:** sweep squircle corners through toggle controls and overlay surfaces ([72a2c79](https://github.com/konopyanovM/thalassic/commit/72a2c79))
- **themes:** added press effect on button, chip control and toggle button ([70b7bf9](https://github.com/konopyanovM/thalassic/commit/70b7bf9))
- **themes:** media player theming ([321e1e2](https://github.com/konopyanovM/thalassic/commit/321e1e2))
- **themes:** add general accent color palettes ([521e1b9](https://github.com/konopyanovM/thalassic/commit/521e1b9))
- **themes/button:** opaque tonal fab — wash composited over the surface ([15165d4](https://github.com/konopyanovM/thalassic/commit/15165d4))
- **themes/button:** overridable button cursor for drag grips ([afdcc9b](https://github.com/konopyanovM/thalassic/commit/afdcc9b))
- **themes/color-variants:** let an inherited accent stand in for a components hue ([284ad47](https://github.com/konopyanovM/thalassic/commit/284ad47))
- **themes/swipe-actions:** let the content box carry a parent grids tracks ([adfcf3c](https://github.com/konopyanovM/thalassic/commit/adfcf3c))
- **ui:** color components — swatch, range, picker, and input ([9646623](https://github.com/konopyanovM/thalassic/commit/9646623))
- **ui:** extract tls-color-swatch-picker from the color pickers presets ([462a2ff](https://github.com/konopyanovM/thalassic/commit/462a2ff))
- **ui:** tls-fab-menu speed dial ([91a3281](https://github.com/konopyanovM/thalassic/commit/91a3281))
- **ui:** add a stretch input to tls-button ([c467325](https://github.com/konopyanovM/thalassic/commit/c467325))
- **ui:** give the color swatch picker an options API ([664d456](https://github.com/konopyanovM/thalassic/commit/664d456))
- **ui:** add tls-sheet, a persistent bottom sheet with detents on the sheet-motion engine ([db36c00](https://github.com/konopyanovM/thalassic/commit/db36c00))
- **ui/accordion:** stacked disclosure built on @angular/aria ([4474b84](https://github.com/konopyanovM/thalassic/commit/4474b84))
- **ui/alert:** added close button and enter, leave animations ([ef9e9d1](https://github.com/konopyanovM/thalassic/commit/ef9e9d1))
- **ui/button:** added fab option ([71a2da2](https://github.com/konopyanovM/thalassic/commit/71a2da2))
- **ui/carousel:** slide gallery with swipe, autoplay and per-slide ARIA ([a649880](https://github.com/konopyanovM/thalassic/commit/a649880))
- **ui/color:** hexCase display mode — uppercase hex readouts, lowercase values ([9f0e41c](https://github.com/konopyanovM/thalassic/commit/9f0e41c))
- **ui/color-input:** picker only mode — value comes only from the panel ([efca268](https://github.com/konopyanovM/thalassic/commit/efca268))
- **ui/confirm:** open anchored confirms as centered modals below a breakpoint ([a6abf0f](https://github.com/konopyanovM/thalassic/commit/a6abf0f))
- **ui/date-time-picker:** minDate and maxDate bounds disabling out-of-range days ([b637791](https://github.com/konopyanovM/thalassic/commit/b637791))
- **ui/drawer:** slide drawers from their origin, open them by drag, and wait on real exit animations ([416392a](https://github.com/konopyanovM/thalassic/commit/416392a))
- **ui/form-control-group:** addon click hands over the control beside it ([2dbd701](https://github.com/konopyanovM/thalassic/commit/2dbd701))
- **ui/form-item:** maxLength input with a footer character counter ([55498cb](https://github.com/konopyanovM/thalassic/commit/55498cb))
- **ui/icon:** media playback icons ([1194dfc](https://github.com/konopyanovM/thalassic/commit/1194dfc))
- **ui/input:** plain variant for a title edited in place ([d895bf9](https://github.com/konopyanovM/thalassic/commit/d895bf9))
- **ui/media:** video and audio player secondary entry point ([2b35194](https://github.com/konopyanovM/thalassic/commit/2b35194))
- **ui/media:** seek feedback badge for keyboard seeks ([3a55942](https://github.com/konopyanovM/thalassic/commit/3a55942))
- **ui/menu:** present menus as draggable bottom sheets below a configured breakpoint ([694c675](https://github.com/konopyanovM/thalassic/commit/694c675))
- **ui/picker-field:** field-shaped trigger shell for panel-holding controls ([4d9da2a](https://github.com/konopyanovM/thalassic/commit/4d9da2a))
- **ui/popover:** panelClass input for per-instance panel styling ([727b567](https://github.com/konopyanovM/thalassic/commit/727b567))
- **ui/swipe-actions:** rubber-band overdrag past the full reveal ([530acdd](https://github.com/konopyanovM/thalassic/commit/530acdd))

### 🩹 Fixes

- **core:** reset added for dl, dd and figure elements ([4fb1ca1](https://github.com/konopyanovM/thalassic/commit/4fb1ca1))
- **core:** visually hidden mixin fixed container ([f0abd86](https://github.com/konopyanovM/thalassic/commit/f0abd86))
- **themes:** draw every border-radius from the radius token scale ([ae528da](https://github.com/konopyanovM/thalassic/commit/ae528da))
- **themes/confirm:** wrap the actions when their labels outgrow the panel ([b72488a](https://github.com/konopyanovM/thalassic/commit/b72488a))
- **themes/sheet:** fixed pointer event none class apply ([53c8e2c](https://github.com/konopyanovM/thalassic/commit/53c8e2c))
- **ui:** overlay component hosts leave the flow instead of claiming layout gaps ([b7e31ed](https://github.com/konopyanovM/thalassic/commit/b7e31ed))
- **ui:** stop the centered bottom placement consuming the x offset ([eed03b5](https://github.com/konopyanovM/thalassic/commit/eed03b5))
- **ui/alert:** config-driven closable, shared close button and line-aligned corner pin ([c2156e3](https://github.com/konopyanovM/thalassic/commit/c2156e3))
- **ui/infinite-scroll:** reserve the end notice for an end found by paging ([e2754b8](https://github.com/konopyanovM/thalassic/commit/e2754b8))
- **ui/sheet:** theme-owned slot layout, safe-area lip and pointer-safe focus ([386263e](https://github.com/konopyanovM/thalassic/commit/386263e))
- **ui/swipe-actions:** claim the horizontal axis and hit-test as a block ([6d16de1](https://github.com/konopyanovM/thalassic/commit/6d16de1))
- **ui/swipe-actions:** rebase the reveal at gesture lock so it grows from zero ([6b9748d](https://github.com/konopyanovM/thalassic/commit/6b9748d))
- **ui/swipe-actions:** give panel content the full reveal to centre within ([6e79f97](https://github.com/konopyanovM/thalassic/commit/6e79f97))
- **ui/swipe-actions:** refuse a commit toward a side with no action ([1f8ab9a](https://github.com/konopyanovM/thalassic/commit/1f8ab9a))
- **ui/toast:** keep the toast outlet internal to the service ([1956062](https://github.com/konopyanovM/thalassic/commit/1956062))
- **ui/tooltip:** stay out of taps on interactive hosts and their handed-over focus ([8344503](https://github.com/konopyanovM/thalassic/commit/8344503))
- **ui/tooltip:** retire on press and ignore pointer-granted focus ([da4a8e8](https://github.com/konopyanovM/thalassic/commit/da4a8e8))

### ❤️ Thank You

- konopyanov

## 22.20.1 (2026-08-13)

This was a version bump only, there were no code changes.

## 22.20.0 (2026-08-13)

### 🚀 Features

- **core:** added pull to refresh directive ([38cf034](https://github.com/konopyanovM/thalassic/commit/38cf034))

### ❤️ Thank You

- konopyanov

## 22.19.3 (2026-08-12)

### 🩹 Fixes

- **themes/tabs:** view transition name set to none for tabs content ([7310c8d](https://github.com/konopyanovM/thalassic/commit/7310c8d))

### ❤️ Thank You

- konopyanov

## 22.19.2 (2026-08-12)

### 🩹 Fixes

- **ui/autocomplete:** emit queryChange when the field is emptied ([9b58283](https://github.com/konopyanovM/thalassic/commit/9b58283))

### ❤️ Thank You

- konopyanov

## 22.19.1 (2026-08-12)

### 🚀 Features

- **ui/autocomplete:** search a source the control does not hold ([fc5208f](https://github.com/konopyanovM/thalassic/commit/fc5208f))

### 🩹 Fixes

- **ui/autocomplete:** keep a committed selection usable under a query floor ([0fafc02](https://github.com/konopyanovM/thalassic/commit/0fafc02))
- **ui/tooltip:** show for focus inside the host, and one tooltip at a time ([714113e](https://github.com/konopyanovM/thalassic/commit/714113e))

### ❤️ Thank You

- konopyanov

## 22.19.0 (2026-08-12)

### 🚀 Features

- **ui:** added infinite scroll component ([7ddd87f](https://github.com/konopyanovM/thalassic/commit/7ddd87f))
- **ui/drawer:** drag-to-dismiss from the grabber ([1df7f18](https://github.com/konopyanovM/thalassic/commit/1df7f18))

### ❤️ Thank You

- konopyanov

## 22.18.1 (2026-08-10)

### 🚀 Features

- **ui/alert:** icon slot and leading edge accent ([3fa2c17](https://github.com/konopyanovM/thalassic/commit/3fa2c17))

### ❤️ Thank You

- konopyanov

## 22.18.0 (2026-08-10)

### 🚀 Features

- **ui:** file drop target directive added ([91c1430](https://github.com/konopyanovM/thalassic/commit/91c1430))

### ❤️ Thank You

- konopyanov

## 22.17.7 (2026-08-10)

### 🩹 Fixes

- **themes:** added text no wrap rule to button ([174d398](https://github.com/konopyanovM/thalassic/commit/174d398))

### ❤️ Thank You

- konopyanov

## 22.17.6 (2026-08-09)

### 🚀 Features

- **ui/form-item:** added custom label template ([d58b9d0](https://github.com/konopyanovM/thalassic/commit/d58b9d0))

### ❤️ Thank You

- konopyanov

## 22.17.5 (2026-08-09)

### 🚀 Features

- **themes/button:** squircle corners and a unified disabled treatment ([aabbfc4](https://github.com/konopyanovM/thalassic/commit/aabbfc4))
- **ui/menu:** render item shortcuts as nested kbd keycaps ([145bc4f](https://github.com/konopyanovM/thalassic/commit/145bc4f))
- **ui/menu:** checkable items, descriptions ([96e8237](https://github.com/konopyanovM/thalassic/commit/96e8237))
- **ui/menu:** per-item content templates with managed item wrapper ([4271bb9](https://github.com/konopyanovM/thalassic/commit/4271bb9))

### 🩹 Fixes

- **ui/menu:** expose labeled sections to assistive tech and cap menu width ([f43e785](https://github.com/konopyanovM/thalassic/commit/f43e785))

### ❤️ Thank You

- konopyanov

## 22.17.4 (2026-08-09)

### 🩹 Fixes

- **themes:** resolve core styles by package specifier ([6251722](https://github.com/konopyanovM/thalassic/commit/6251722))

### ❤️ Thank You

- konopyanov

## 22.17.3 (2026-08-08)

### 🚀 Features

- **ui/table:** collapse columns below a container breakpoint ([462ac55](https://github.com/konopyanovM/thalassic/commit/462ac55))

### ❤️ Thank You

- konopyanov

## 22.17.2 (2026-08-08)

This was a version bump only, there were no code changes.

## 22.17.1 (2026-08-08)

### 🩹 Fixes

- **ui/skeleton:** radius accepts theme scale tokens ([038cf1c](https://github.com/konopyanovM/thalassic/commit/038cf1c))

### ❤️ Thank You

- konopyanov

## 22.17.0 (2026-08-08)

### 🚀 Features

- **ui:** added rating component ([f96ef8d](https://github.com/konopyanovM/thalassic/commit/f96ef8d))
- **ui:** added progress component ([47d16ac](https://github.com/konopyanovM/thalassic/commit/47d16ac))
- **ui:** added dialog animations ([8c2afb6](https://github.com/konopyanovM/thalassic/commit/8c2afb6))
- **ui:** added virtual-scroll component ([94882a2](https://github.com/konopyanovM/thalassic/commit/94882a2))
- **ui:** added virtual scroll support to select, multi-select and autocomplete ([eb2daa4](https://github.com/konopyanovM/thalassic/commit/eb2daa4))
- **ui/calendar:** view, header, density and grid-line customization ([5bb7d3b](https://github.com/konopyanovM/thalassic/commit/5bb7d3b))
- **ui/drawer:** added grabber to drawer ([7b3ba4c](https://github.com/konopyanovM/thalassic/commit/7b3ba4c))
- **ui/skeleton:** radius accepts theme scale tokens ([fff99cd](https://github.com/konopyanovM/thalassic/commit/fff99cd))
- **ui/stepper:** added labelPosition and invalid step state, fixed vertical layout, last-item wrap and focus ring ([ff877d7](https://github.com/konopyanovM/thalassic/commit/ff877d7))
- **ui/table:** added maxHeight scrollable mode with sticky header ([37a708a](https://github.com/konopyanovM/thalassic/commit/37a708a))

### 🩹 Fixes

- **themes:** replace undefined custom properties in toast, pagination and agenda ([d9f3347](https://github.com/konopyanovM/thalassic/commit/d9f3347))

### ❤️ Thank You

- konopyanov

## 22.16.1 (2026-08-05)

### 🚀 Features

- **ui/confirm:** added size to confirm ([dc3e4d7](https://github.com/konopyanovM/thalassic/commit/dc3e4d7))

### ❤️ Thank You

- konopyanov

## 22.16.0 (2026-08-03)

### 🚀 Features

- **ui:** added slider component ([7caaed2](https://github.com/konopyanovM/thalassic/commit/7caaed2))
- **ui/slider:** added tooltip to slider ([9532c1d](https://github.com/konopyanovM/thalassic/commit/9532c1d))

### ❤️ Thank You

- konopyanov

## 22.15.3 (2026-08-03)

### 🚀 Features

- **ui/dialog:** structural header, body and footer components ([e20d044](https://github.com/konopyanovM/thalassic/commit/e20d044))
- **ui/locale:** configurable 12/24-hour clock via hourCycle ([c5031eb](https://github.com/konopyanovM/thalassic/commit/c5031eb))

### ❤️ Thank You

- konopyanov

## 22.15.2 (2026-08-03)

### 🚀 Features

- **ui/tooltip:** added arrow to tooltip ([9d2b5af](https://github.com/konopyanovM/thalassic/commit/9d2b5af))

### 🩹 Fixes

- **core:** pan lock ratio added ([a35ca08](https://github.com/konopyanovM/thalassic/commit/a35ca08))

### ❤️ Thank You

- konopyanov

## 22.15.1 (2026-08-03)

### 🩹 Fixes

- **core:** pan gesture robustness and hot-path cleanups ([66ad9b0](https://github.com/konopyanovM/thalassic/commit/66ad9b0))

### ❤️ Thank You

- konopyanov

## 22.15.0 (2026-08-03)

### 🚀 Features

- rich text editor component added ([3bbf45c](https://github.com/konopyanovM/thalassic/commit/3bbf45c))
- **core:** pan and swipe gesture directives ([1b90960](https://github.com/konopyanovM/thalassic/commit/1b90960))
- **ui:** added activity heatmap component ([d28aced](https://github.com/konopyanovM/thalassic/commit/d28aced))

### 🩹 Fixes

- **ui:** rich editor styles improvements ([6fbb2be](https://github.com/konopyanovM/thalassic/commit/6fbb2be))

### 🔥 Performance

- **ui:** activity heatmap tooltip optimization ([a7ec04a](https://github.com/konopyanovM/thalassic/commit/a7ec04a))

### ❤️ Thank You

- konopyanov

## 22.14.3 (2026-08-02)

### 🩹 Fixes

- **ui:** select tab when clicking an SVG icon inside a tab or step ([cba18f9](https://github.com/konopyanovM/thalassic/commit/cba18f9))

### ❤️ Thank You

- konopyanov

## 22.14.2 (2026-08-02)

### 🚀 Features

- **ui/tabs:** added header align and items align inputs ([fc712d8](https://github.com/konopyanovM/thalassic/commit/fc712d8))

### 🩹 Fixes

- **ui/tabs:** tabs style fixes ([ea6f03e](https://github.com/konopyanovM/thalassic/commit/ea6f03e))

### ❤️ Thank You

- konopyanov

## 22.14.1 (2026-08-02)

### 🩹 Fixes

- **ui/breadcrumbs:** added custom item template to breadcrumbs component ([400ba8a](https://github.com/konopyanovM/thalassic/commit/400ba8a))

### ❤️ Thank You

- konopyanov

## 22.14.0 (2026-08-02)

### 🚀 Features

- **ui:** custom option template for select, multi-select and autocomplete ([9340ea0](https://github.com/konopyanovM/thalassic/commit/9340ea0))

### 🩹 Fixes

- correctness and hardening fixes ([56e2f7a](https://github.com/konopyanovM/thalassic/commit/56e2f7a))
- **themes:** transparent rest background and translucent state layers for text and outlined variants ([bb10d88](https://github.com/konopyanovM/thalassic/commit/bb10d88))
- **themes/tab-header:** raise segmented active pill above the track on dark theme ([414776d](https://github.com/konopyanovM/thalassic/commit/414776d))
- **ui:** form controls bug fixes and improvements ([aa79f51](https://github.com/konopyanovM/thalassic/commit/aa79f51))
- **ui/password:** toggle fills the field height and scales with the group size ([d760da5](https://github.com/konopyanovM/thalassic/commit/d760da5))

### ❤️ Thank You

- konopyanov

## 22.13.0 (2026-08-02)

### 🚀 Features

- **ui:** added locale support ([cb69789](https://github.com/konopyanovM/thalassic/commit/cb69789))
- **ui/form-control-group:** support leading-icon addons on trigger controls ([2a86fac](https://github.com/konopyanovM/thalassic/commit/2a86fac))
- **ui/tab-nav:** added divider input to tab nav directive ([dc98e81](https://github.com/konopyanovM/thalassic/commit/dc98e81))

### 🩹 Fixes

- typography line height fixes, chip added xs size, chip design improvement ([8f0a9f2](https://github.com/konopyanovM/thalassic/commit/8f0a9f2))
- **themes/form-control-group:** fixed form control group sizes ([3c1de81](https://github.com/konopyanovM/thalassic/commit/3c1de81))

### ❤️ Thank You

- konopyanov

## 22.12.0 (2026-08-01)

### 🚀 Features

- **ui:** added tab nav component ([edcffca](https://github.com/konopyanovM/thalassic/commit/edcffca))

### ❤️ Thank You

- konopyanov

## 22.11.0 (2026-08-01)

### 🚀 Features

- **ui:** added highlight and mark components ([5fc5acd](https://github.com/konopyanovM/thalassic/commit/5fc5acd))

### 🩹 Fixes

- **ui/tabs:** fixed tabs angular aria  directive ([01af3f0](https://github.com/konopyanovM/thalassic/commit/01af3f0))

### ❤️ Thank You

- konopyanov

## 22.10.0 (2026-08-01)

### 🚀 Features

- **ui:** added breadcrumbs component ([32326cc](https://github.com/konopyanovM/thalassic/commit/32326cc))
- **ui:** added mask directive ([03ed159](https://github.com/konopyanovM/thalassic/commit/03ed159))
- **ui/password:** added start icon template support ([4017d39](https://github.com/konopyanovM/thalassic/commit/4017d39))

### ❤️ Thank You

- konopyanov

## 22.9.0 (2026-08-01)

### 🚀 Features

- **themes:** added touch target mixin and applied to some components ([368205a](https://github.com/konopyanovM/thalassic/commit/368205a))
- **ui:** autocomplete component added ([08202be](https://github.com/konopyanovM/thalassic/commit/08202be))
- **ui:** added toggle button ([e74a8e5](https://github.com/konopyanovM/thalassic/commit/e74a8e5))
- **ui:** added kbd directive ([60f5dad](https://github.com/konopyanovM/thalassic/commit/60f5dad))

### 🩹 Fixes

- **ui/badge:** added bordered option to badge ([bb50e6c](https://github.com/konopyanovM/thalassic/commit/bb50e6c))

### ❤️ Thank You

- konopyanov

## 22.8.0 (2026-07-31)

### 🚀 Features

- **core:** added viewport service ([a606ed3](https://github.com/konopyanovM/thalassic/commit/a606ed3))
- **themes:** added tabs segmented variant ([d7a7473](https://github.com/konopyanovM/thalassic/commit/d7a7473))
- **themes:** added tint scss function ([1e23738](https://github.com/konopyanovM/thalassic/commit/1e23738))

### 🩹 Fixes

- **core:** added display-mode mixin ([70c9883](https://github.com/konopyanovM/thalassic/commit/70c9883))

### ❤️ Thank You

- konopyanov

## 22.7.0 (2026-07-28)

### 🚀 Features

- **ui:** added splitter component ([52f0ace](https://github.com/konopyanovM/thalassic/commit/52f0ace))
- **ui:** added image compare component ([fb22edf](https://github.com/konopyanovM/thalassic/commit/fb22edf))
- **ui/badge:** added inset input ([702e631](https://github.com/konopyanovM/thalassic/commit/702e631))

### 🩹 Fixes

- **ui/tabs:** fixed tabs scroll ([0431b3f](https://github.com/konopyanovM/thalassic/commit/0431b3f))

### ❤️ Thank You

- konopyanov

## 22.6.0 (2026-07-26)

### 🚀 Features

- added progress bar to toast ([37936f9](https://github.com/konopyanovM/thalassic/commit/37936f9))
- added font awesome icon config adapter ([5fdbd54](https://github.com/konopyanovM/thalassic/commit/5fdbd54))
- **ui:** added badge component ([70d4190](https://github.com/konopyanovM/thalassic/commit/70d4190))
- **ui:** added tonal variants to button and badge ([5184141](https://github.com/konopyanovM/thalassic/commit/5184141))
- **ui:** tonal variant added to other components ([832323f](https://github.com/konopyanovM/thalassic/commit/832323f))
- **ui:** toast component added ([992e962](https://github.com/konopyanovM/thalassic/commit/992e962))
- **ui:** added icon registry ([9bc5389](https://github.com/konopyanovM/thalassic/commit/9bc5389))

### 🩹 Fixes

- **ui:** fixed pagination and tabs query sync ([6d8d94a](https://github.com/konopyanovM/thalassic/commit/6d8d94a))

### ❤️ Thank You

- konopyanov

## 22.5.1 (2026-07-25)

### 🚀 Features

- **ui/tabs:** added header template input to tabs ([cc72757](https://github.com/konopyanovM/thalassic/commit/cc72757))

### ❤️ Thank You

- konopyanov

## 22.5.0 (2026-07-23)

### 🚀 Features

- added full calendar component ([63e0c7b](https://github.com/konopyanovM/thalassic/commit/63e0c7b))
- added header position input to tabs ([519bf2a](https://github.com/konopyanovM/thalassic/commit/519bf2a))
- **ui:** added calendar component ([6e6a12b](https://github.com/konopyanovM/thalassic/commit/6e6a12b))
- **ui/tabs:** added orientation to tabs component ([42d239b](https://github.com/konopyanovM/thalassic/commit/42d239b))

### 🩹 Fixes

- calendar bug fixes and improvements ([0362d0f](https://github.com/konopyanovM/thalassic/commit/0362d0f))

### ❤️ Thank You

- konopyanov

## 22.4.0 (2026-07-19)

### 🚀 Features

- **core:** add container-breakpoint mixin ([e48831d](https://github.com/konopyanovM/thalassic/commit/e48831d))

### ❤️ Thank You

- konopyanov

## 22.3.1 (2026-07-18)

### 🩹 Fixes

- make touched dirty as default error trigger ([3e82dc7](https://github.com/konopyanovM/thalassic/commit/3e82dc7))

### ❤️ Thank You

- konopyanov

## 22.3.0 (2026-07-17)

### 🚀 Features

- **ui:** added error trigger option ([1e79d37](https://github.com/konopyanovM/thalassic/commit/1e79d37))

### 🩹 Fixes

- components types expose ([28300b3](https://github.com/konopyanovM/thalassic/commit/28300b3))

### ❤️ Thank You

- konopyanov

## 22.2.1 (2026-07-17)

### 🩹 Fixes

- **ui:** form control group and toggle group background fixed ([62671dc](https://github.com/konopyanovM/thalassic/commit/62671dc))

### ❤️ Thank You

- konopyanov

## 22.2.0 (2026-07-16)

### 🚀 Features

- **ui:** added pending loader to some form controls ([8439e3c](https://github.com/konopyanovM/thalassic/commit/8439e3c))

### ❤️ Thank You

- konopyanov

## 22.1.0 (2026-07-14)

### 🚀 Features

- added fluid option to toggle group ([dc5820b](https://github.com/konopyanovM/thalassic/commit/dc5820b))
- file uploader renamed to file input, add variant input to file input ([c3de03f](https://github.com/konopyanovM/thalassic/commit/c3de03f))
- **ui/file-input:** added size and hide file list inputs ([ebfca1d](https://github.com/konopyanovM/thalassic/commit/ebfca1d))
- **ui/odometer:** added delay input ([c8afd87](https://github.com/konopyanovM/thalassic/commit/c8afd87))
- **ui/tabs:** added disable tab input ([c8be22d](https://github.com/konopyanovM/thalassic/commit/c8be22d))

### ❤️ Thank You

- konopyanov

## 22.0.1 (2026-07-12)

### 🚀 Features

- **ui/form-item:** added label position and spread inputs ([59a799c](https://github.com/konopyanovM/thalassic/commit/59a799c))

### ❤️ Thank You

- konopyanov

# 22.0.0 (2026-07-09)

### 🚀 Features

- added autosize to textarea ([d9f5371](https://github.com/konopyanovM/thalassic/commit/d9f5371))

### ❤️ Thank You

- konopyanov

## 0.19.0 (2026-07-06)

### 🚀 Features

- **ui:** added confirm component and service ([3c05ef1](https://github.com/konopyanovM/thalassic/commit/3c05ef1))
- **ui:** added odometer component ([4202ba3](https://github.com/konopyanovM/thalassic/commit/4202ba3))

### ❤️ Thank You

- konopyanov

## 0.18.0 (2026-07-05)

### 🚀 Features

- **core:** added rtl direction support and migrated service state to signals ([3c9d8be](https://github.com/konopyanovM/thalassic/commit/3c9d8be))
- **ui:** added tabs query sync directive ([49b6a54](https://github.com/konopyanovM/thalassic/commit/49b6a54))
- **ui:** added pagination query sync directive and shared query sync class ([4430e86](https://github.com/konopyanovM/thalassic/commit/4430e86))
- **ui:** made components rtl-aware ([08e8c4e](https://github.com/konopyanovM/thalassic/commit/08e8c4e))
- **ui/tooltip:** added enter and leave animations to tooltip ([0029664](https://github.com/konopyanovM/thalassic/commit/0029664))

### 🩹 Fixes

- **ui/stepper:** added overflow hidden to tls stepper content ([6db7203](https://github.com/konopyanovM/thalassic/commit/6db7203))

### ❤️ Thank You

- konopyanov

## 0.17.1 (2026-07-05)

### 🩹 Fixes

- **ui:** fixed controls widths ([1924ac0](https://github.com/konopyanovM/thalassic/commit/1924ac0))

### ❤️ Thank You

- konopyanov

## 0.17.0 (2026-07-05)

### 🚀 Features

- **ui:** forward accessibility attributes to inner controls ([3726b4f](https://github.com/konopyanovM/thalassic/commit/3726b4f))
- **ui:** added input number component ([9fc3339](https://github.com/konopyanovM/thalassic/commit/9fc3339))
- **ui/form-item:** wire label to projected controls via aria-labelledby ([d4a0ebd](https://github.com/konopyanovM/thalassic/commit/d4a0ebd))
- **ui/form-item:** connect label to controls via for/id and aria-labelledby ([4c77ac3](https://github.com/konopyanovM/thalassic/commit/4c77ac3))

### ❤️ Thank You

- konopyanov

## 0.16.0 (2026-07-04)

### 🚀 Features

- **core/motion:** add motion levels with animated select panel ([7ea7667](https://github.com/konopyanovM/thalassic/commit/7ea7667))
- **core/motion:** add motion levels with animated overlay panels ([3dfeaf8](https://github.com/konopyanovM/thalassic/commit/3dfeaf8))
- **themes:** increase control heights ([adc333e](https://github.com/konopyanovM/thalassic/commit/adc333e))
- **ui/form-item:** added show required marker and optional text options ([1b112c7](https://github.com/konopyanovM/thalassic/commit/1b112c7))

### 🩹 Fixes

- **ui/menu:** fixed context instant close ([afc7e21](https://github.com/konopyanovM/thalassic/commit/afc7e21))

### ❤️ Thank You

- konopyanov

## 0.15.3 (2026-07-02)

### 🚀 Features

- **core/container:** add @container-driven tls-container ([3ac5f68](https://github.com/konopyanovm/thalassic/commit/3ac5f68))

### ❤️ Thank You

- konopyanov

## 0.15.2 (2026-07-01)

### 🩹 Fixes

- **ui/stepper:** removed padding and added gap to stepper ([604a8c0](https://github.com/konopyanovm/thalassic/commit/604a8c0))

### ❤️ Thank You

- konopyanov

## 0.15.1 (2026-07-01)

### 🩹 Fixes

- **ui/stepper:** fixed stepper height inherit ([ff65455](https://github.com/konopyanovm/thalassic/commit/ff65455))

### ❤️ Thank You

- konopyanov

## 0.15.0 (2026-06-28)

### 🚀 Features

- **ui:** expose FormControl, ValueFormControl, and CheckboxFormControl as public API ([7d2471c](https://github.com/konopyanovm/thalassic/commit/7d2471c))
- **ui/menu:** add link support to action items ([3abdc95](https://github.com/konopyanovm/thalassic/commit/3abdc95))
- **ui/skeleton:** accept string values for size, width, and height inputs ([328e487](https://github.com/konopyanovm/thalassic/commit/328e487))

### 🩹 Fixes

- **themes:** typography font sizes rescaled ([35cb9a3](https://github.com/konopyanovm/thalassic/commit/35cb9a3))
- **ui:** border added to select and multiselect ([e7999fe](https://github.com/konopyanovm/thalassic/commit/e7999fe))

### ❤️ Thank You

- konopyanov

## 0.14.2 (2026-06-24)

### 🩹 Fixes

- **ui:** chip group multiple default to false ([924d70d](https://github.com/konopyanovm/thalassic/commit/924d70d))
- **ui:** chip default border radius set to md ([ce9b215](https://github.com/konopyanovm/thalassic/commit/ce9b215))

### ❤️ Thank You

- konopyanov

## 0.14.1 (2026-06-24)

### 🩹 Fixes

- **themes:** size tiers set min-height, icon variants kept square via aspect-ratio ([b617ee4](https://github.com/konopyanovm/thalassic/commit/b617ee4))

### ❤️ Thank You

- konopyanov

## 0.14.0 (2026-06-24)

### 🚀 Features

- **ui:** add fluid input to chip component ([13d02d1](https://github.com/konopyanovm/thalassic/commit/13d02d1))
- **ui:** added fluid input to chip group ([23f8e62](https://github.com/konopyanovm/thalassic/commit/23f8e62))

### 🩹 Fixes

- **ui:** form item fixed children fluid mode, added reserved label space input ([396eee1](https://github.com/konopyanovm/thalassic/commit/396eee1))
- **ui:** when clearable is on add padding in select component ([702eb72](https://github.com/konopyanovm/thalassic/commit/702eb72))
- **ui:** refactored from selection mode to boolean multiple true/false ([3eee9e0](https://github.com/konopyanovm/thalassic/commit/3eee9e0))
- **ui:** added source option to selection group context ([530592e](https://github.com/konopyanovm/thalassic/commit/530592e))

### ❤️ Thank You

- konopyanov

## 0.13.1 (2026-06-22)

### 🩹 Fixes

- **ui:** fixed chip height ([3ae7217](https://github.com/konopyanovm/thalassic/commit/3ae7217))

### ❤️ Thank You

- konopyanov

## 0.13.0 (2026-06-22)

### 🚀 Features

- **core:** added layout utility classes ([d9a1265](https://github.com/konopyanovm/thalassic/commit/d9a1265))

### ❤️ Thank You

- konopyanov

## 0.12.1 (2026-06-22)

### 🩹 Fixes

- **ui:** added chip group config to ui provider ([062c7f7](https://github.com/konopyanovm/thalassic/commit/062c7f7))

### ❤️ Thank You

- konopyanov

## 0.12.0 (2026-06-22)

### 🚀 Features

- **ui:** chip group component added ([d02e3fc](https://github.com/konopyanovm/thalassic/commit/d02e3fc))
- **ui:** added checked variant input to chip and chip group components ([e009e28](https://github.com/konopyanovm/thalassic/commit/e009e28))

### ❤️ Thank You

- konopyanov

## 0.11.0 (2026-06-21)

### 🚀 Features

- **ui:** added multi select component ([445e529](https://github.com/konopyanovm/thalassic/commit/445e529))

### ❤️ Thank You

- konopyanov

## 0.10.0 (2026-06-21)

### 🚀 Features

- **ui:** added form control group component ([0731c8d](https://github.com/konopyanovm/thalassic/commit/0731c8d))
- **ui:** added custom icons input to password component ([bde7364](https://github.com/konopyanovm/thalassic/commit/bde7364))
- **ui:** added chip component ([4aa99e2](https://github.com/konopyanovm/thalassic/commit/4aa99e2))
- **ui:** skeleton defaults to full size when no dimensions provided ([0d53523](https://github.com/konopyanovm/thalassic/commit/0d53523))
- **ui:** added chip input component ([a15ba79](https://github.com/konopyanovm/thalassic/commit/a15ba79))
- **ui:** added toggle group component ([f748e83](https://github.com/konopyanovm/thalassic/commit/f748e83))
- **ui:** added file uploader component ([0ab2cb6](https://github.com/konopyanovm/thalassic/commit/0ab2cb6))

### 🩹 Fixes

- **ui:** fixed button link mode ([1f37410](https://github.com/konopyanovm/thalassic/commit/1f37410))
- **ui:** fixed ui configs ([d9b427a](https://github.com/konopyanovm/thalassic/commit/d9b427a))
- **ui:** fixed chip template context ([a64fdd3](https://github.com/konopyanovm/thalassic/commit/a64fdd3))
- **ui:** ui config provider added missing configs ([838b1fb](https://github.com/konopyanovm/thalassic/commit/838b1fb))

### ❤️ Thank You

- konopyanov

## 0.9.0 (2026-06-14)

### 🚀 Features

- **ui:** added textarea component ([d68fa76](https://github.com/konopyanovM/thalassic/commit/d68fa76))
- **ui:** added menu component ([16e368c](https://github.com/konopyanovM/thalassic/commit/16e368c))

### ❤️ Thank You

- konopyanov

## 0.8.2 (2026-06-13)

### 🩹 Fixes

- **ui:** declare @angular/cdk as peer dependency ([117adb4](https://github.com/konopyanovM/thalassic/commit/117adb4))

### ❤️ Thank You

- konopyanov

## 0.8.1 (2026-06-13)

### 🩹 Fixes

- **ui:** fixed select component undefined value ([61cbe45](https://github.com/konopyanovM/thalassic/commit/61cbe45))

### ❤️ Thank You

- konopyanov

## 0.8.0 (2026-06-13)

### 🚀 Features

- **ui:** added select form control component ([e372a58](https://github.com/konopyanovM/thalassic/commit/e372a58))
- **ui:** added clearable option to select component ([64401ae](https://github.com/konopyanovM/thalassic/commit/64401ae))
- **ui:** added table component ([5bc12f0](https://github.com/konopyanovM/thalassic/commit/5bc12f0))
- **ui:** added pagination component ([99d4dd8](https://github.com/konopyanovM/thalassic/commit/99d4dd8))
- **ui:** added popover component ([1dd05a1](https://github.com/konopyanovM/thalassic/commit/1dd05a1))
- **ui:** added date time picker component, small fixes and improvements ([e4442f4](https://github.com/konopyanovM/thalassic/commit/e4442f4))
- **ui:** added dialog component ([c9ba090](https://github.com/konopyanovM/thalassic/commit/c9ba090))

### 🩹 Fixes

- **ui:** select clearable button fix and pagination prev and next page guard ([2c541a7](https://github.com/konopyanovM/thalassic/commit/2c541a7))
- **ui:** date time picker added to config ([f6d1dde](https://github.com/konopyanovM/thalassic/commit/f6d1dde))
- **ui:** fixed readonly, disabled, invalid states for inline date time picker ([50bf483](https://github.com/konopyanovM/thalassic/commit/50bf483))

### ❤️ Thank You

- konopyanov

## 0.7.0 (2026-05-11)

### 🚀 Features

- **core:** added resize observer directive ([e24182b](https://github.com/konopyanovM/thalassic/commit/e24182b))
- **ui:** added theme change observable listeners ([c3718dc](https://github.com/konopyanovM/thalassic/commit/c3718dc))
- **ui:** added chart component ([977ebcd](https://github.com/konopyanovM/thalassic/commit/977ebcd))
- **ui:** added pin input component ([f9c412e](https://github.com/konopyanovM/thalassic/commit/f9c412e))
- **ui:** added tooltip directive ([60883fa](https://github.com/konopyanovM/thalassic/commit/60883fa))
- **ui:** added stepper component ([1affe7a](https://github.com/konopyanovM/thalassic/commit/1affe7a))
- **ui:** added icon templates to stepper ([ee6fe7c](https://github.com/konopyanovM/thalassic/commit/ee6fe7c))
- **ui:** added keyboard navigation to stepper ([0f3465a](https://github.com/konopyanovM/thalassic/commit/0f3465a))
- **ui:** added accessibility attributes to tooltip ([cf929e6](https://github.com/konopyanovM/thalassic/commit/cf929e6))
- **ui:** added loader component ([7c2aa4b](https://github.com/konopyanovM/thalassic/commit/7c2aa4b))
- **ui:** added loader story ([2e4bc2d](https://github.com/konopyanovM/thalassic/commit/2e4bc2d))
- **ui:** added skeleton component ([e1dcfa5](https://github.com/konopyanovM/thalassic/commit/e1dcfa5))

### ❤️ Thank You

- konopyanov

## 0.6.0 (2026-03-28)

### 🚀 Features

- **ui:** added tabs component ([8395302](https://github.com/konopyanovM/thalassic/commit/8395302))

### 🩹 Fixes

- **ui:** added alert component config ([4f888b8](https://github.com/konopyanovM/thalassic/commit/4f888b8))
- **ui:** added role and aria label attributes to alert ([7ceea40](https://github.com/konopyanovM/thalassic/commit/7ceea40))

### ❤️ Thank You

- konopyanov

## 0.5.0 (2026-03-23)

### 🚀 Features

- **ui:** added rounded property to button ([d22661c](https://github.com/konopyanovM/thalassic/commit/d22661c))

### ❤️ Thank You

- konopyanov

## 0.4.1 (2026-03-23)

### 🩹 Fixes

- **ui:** button icon input changed ([2cf65fe](https://github.com/konopyanovM/thalassic/commit/2cf65fe))

### ❤️ Thank You

- konopyanov

## 0.4.0 (2026-03-23)

### 🚀 Features

- **ui:** added alert component ([a582ace](https://github.com/konopyanovM/thalassic/commit/a582ace))

### 🩹 Fixes

- **ui:** password toggle button type set to button ([17e2e21](https://github.com/konopyanovM/thalassic/commit/17e2e21))

### ❤️ Thank You

- konopyanov

## 0.3.1 (2026-03-20)

### 🩹 Fixes

- **ui:** fixed button background opacity and z index ([f08f395](https://github.com/konopyanovM/thalassic/commit/f08f395))

### ❤️ Thank You

- konopyanov

## 0.3.0 (2026-03-20)

### 🚀 Features

- **ui:** added button directive ([632d312](https://github.com/konopyanovM/thalassic/commit/632d312))

### ❤️ Thank You

- konopyanov

## 0.2.0 (2026-03-19)

### 🚀 Features

- **themes:** added colors utils, shade variables moved to core lib ([738fe0a](https://github.com/konopyanovM/thalassic/commit/738fe0a))
- **ui:** added fluid property to button and form controls ([2458ddf](https://github.com/konopyanovM/thalassic/commit/2458ddf))
- **ui:** theme can be set as system, theme service initialized at environment level ([9441310](https://github.com/konopyanovM/thalassic/commit/9441310))
- **ui:** added divider component ([401d604](https://github.com/konopyanovM/thalassic/commit/401d604))

### 🩹 Fixes

- **app:** fixed core styles path ([a1436ac](https://github.com/konopyanovM/thalassic/commit/a1436ac))

### ❤️ Thank You

- konopyanov

## 0.1.1 (2026-03-19)

### 🩹 Fixes

- styles added to dist, core styles improve ([880acde](https://github.com/konopyanovM/thalassic/commit/880acde))

### ❤️ Thank You

- konopyanov

## 0.1.0 (2026-03-17)

### 🚀 Features

- **ui:** added form item component ([6e16f30](https://github.com/konopyanovM/thalassic/commit/6e16f30))
- **ui:** added checkbox form control ([98c34c9](https://github.com/konopyanovM/thalassic/commit/98c34c9))
- **ui:** added radio button form control ([158604d](https://github.com/konopyanovM/thalassic/commit/158604d))

### ❤️ Thank You

- konopyanov

## 0.0.1 (2026-03-15)

### 🚀 Features

- ui library initialized ([d558a7d](https://github.com/konopyanovM/thalassic/commit/d558a7d))
- added guide and info pages, core lib generated ([06a67f0](https://github.com/konopyanovM/thalassic/commit/06a67f0))
- added core and themes libs styles ([7f787d7](https://github.com/konopyanovM/thalassic/commit/7f787d7))
- added prime theme, color variables refactored, added generate theme mixin ([212be98](https://github.com/konopyanovM/thalassic/commit/212be98))
- added color, appearance and size configs to button component ([3582459](https://github.com/konopyanovM/thalassic/commit/3582459))
- added theme service ([1def38b](https://github.com/konopyanovM/thalassic/commit/1def38b))
- **app:** info page changed, ui components bug fixes, improvements, added disabled state to button ([3bb3438](https://github.com/konopyanovM/thalassic/commit/3bb3438))
- **ui:** added switch component ([7493dfe](https://github.com/konopyanovM/thalassic/commit/7493dfe))
- **ui:** added storybook configuration for ui ([20890e4](https://github.com/konopyanovM/thalassic/commit/20890e4))
- **ui:** added input component ([2f0d1db](https://github.com/konopyanovM/thalassic/commit/2f0d1db))
- **ui:** added password form control component, added input directive ([1023045](https://github.com/konopyanovM/thalassic/commit/1023045))
- **ui:** added config provider ([7dc1830](https://github.com/konopyanovM/thalassic/commit/7dc1830))
- **ui-storybook:** added button, icons and switch stories ([6bdef2c](https://github.com/konopyanovM/thalassic/commit/6bdef2c))

### ❤️ Thank You

- konopyanov