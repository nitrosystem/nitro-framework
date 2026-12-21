# Directives

All built-in directives are attributes with the prefix `nt-`. `createApp()` registers all of them. A directive is used as an attribute on any element; extra attributes next to it are its options (`format="..."`, `listen="false"`, `trusted="true"`).

| Directive | Group | Purpose |
| --- | --- | --- |
| [nt-text](nt-text.md) | content | Text of an element from an expression. |
| [nt-html](nt-html.md) | content | HTML from an expression, cleaned by the sanitizer (`trusted="true"` to skip). |
| [nt-compile](nt-compile.md) | content | Trusted HTML template whose directives are run. |
| [nt-date](nt-date.md) | content | Formatted date. |
| [nt-link](nt-link.md) | content | Sets `href`. |
| [nt-class](nt-class.md) | display | Classes by conditions: `{'active': isOn}`. |
| [nt-style](nt-style.md) | display | Inline CSS from expressions. |
| [nt-show](nt-show.md) | display | Show/hide with `display: none`. |
| [nt-hide](nt-hide.md) | display | Opposite of `nt-show`. |
| [nt-if](nt-if.md) | structure | Add/remove an element from the DOM (lazy). |
| [nt-for](nt-for.md) | structure | Repeat an element for a list (`item in items track by item.Id`). |
| [nt-model](nt-model.md) | form | Two-way binding of a form control. |
| [nt-disabled](nt-disabled.md) | form | `disabled` from a condition. |
| [nt-readonly](nt-readonly.md) | form | `readonly` from a condition. |
| [nt-maxlength](nt-maxlength.md) | form | Character limit from data. |
| [nt-click](nt-click.md) | events | Call a scope function on click. |
| [nt-change](nt-change.md) | events | Call a scope function on `change`. |

Two more attributes are handled by the app itself (they are not directives): `nt-once` (evaluate the `{{ }}` of this element once, see [Interpolation](../concepts/interpolation.md)) and `nt-controller` (a boundary that the scan of a parent does not enter, see [Components](../concepts/components.md)).

**Order and priority.** On one element, directives run from the highest priority to the lowest. `nt-for` (100) and `nt-if` (90) are *terminal*: they take over the element and compile it themselves (for every row, or when the condition becomes true). All other directives have priority 0.

**Not in the framework:** `nt-else`, `nt-switch`, `nt-src`, `nt-bind`, `nt-repeat`, `nt-submit`, `nt-keyup`, `nt-focus`, `nt-element` and every `ng-*` directive. Event directives exist only for `click` and `change`. To add more, see [Extending](../guides/extending.md).
