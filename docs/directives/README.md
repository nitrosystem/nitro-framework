# Directives

All built-in directives are attributes with the prefix `nt-`. They are split into [modules](../guides/modules.md): `basic` is in the default `nitro-framework` entry, the others are added with `use` (or take everything with `nitro-framework/full`). A directive whose module is not installed does nothing. A directive is used as an attribute on any element; extra attributes next to it are its options (`format="..."`, `listen="false"`, `trusted="true"`).

| Directive | Module | Purpose |
| --- | --- | --- |
| [nt-text](nt-text.md) | basic | Text of an element from an expression. |
| [nt-html](nt-html.md) | html | HTML from an expression, cleaned by the sanitizer (`trusted="true"` to skip). |
| [nt-compile](nt-compile.md) | compile | Trusted HTML template whose directives are run. |
| [nt-date](nt-date.md) | date | Formatted date. |
| [nt-link](nt-link.md) | basic | Sets `href`. |
| [nt-class](nt-class.md) | basic | Classes by conditions: `{'active': isOn}`. |
| [nt-style](nt-style.md) | display | Inline CSS from expressions. |
| [nt-show](nt-show.md) | display | Show/hide with `display: none`. |
| [nt-hide](nt-hide.md) | display | Opposite of `nt-show`. |
| [nt-if](nt-if.md) | basic | Add/remove an element from the DOM (lazy). |
| [nt-for](nt-for.md) | basic | Repeat an element for a list (`item in items track by item.Id`). |
| [nt-model](nt-model.md) | basic | Two-way binding of a form control. |
| [nt-disabled](nt-disabled.md) | form | `disabled` from a condition. |
| [nt-readonly](nt-readonly.md) | form | `readonly` from a condition. |
| [nt-maxlength](nt-maxlength.md) | form | Character limit from data. |
| [nt-click](nt-click.md) | basic | Call a scope function on click. |
| [nt-change](nt-change.md) | basic | Call a scope function on `change`. |

Two more attributes are handled by the app itself (they are not directives): `nt-once` (evaluate the `{{ }}` of this element once, see [Interpolation](../concepts/interpolation.md)) and `nt-controller` (a boundary that the scan of a parent does not enter, see [Components](../concepts/components.md)).

**Order and priority.** On one element, directives run from the highest priority to the lowest. `nt-for` (100) and `nt-if` (90) are *terminal*: they take over the element and compile it themselves (for every row, or when the condition becomes true). All other directives have priority 0.

**Not in the framework:** `nt-else`, `nt-switch`, `nt-src`, `nt-bind`, `nt-repeat`, `nt-submit`, `nt-keyup`, `nt-focus`, `nt-element` and every `ng-*` directive. Event directives exist only for `click` and `change`. To add more, see [Extending](../guides/extending.md).
