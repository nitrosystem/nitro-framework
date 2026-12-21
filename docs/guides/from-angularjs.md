# Coming from AngularJS

Nitro Framework looks like AngularJS 1.x (HTML attributes, `{{ }}`, dependency injection by name), but it is a much smaller and different engine. Use this table before you assume anything.

| AngularJS | Nitro Framework |
| --- | --- |
| `ng-*` directives | `nt-*` directives (17 of them, see [Directives](../directives/README.md)) |
| `ng-repeat="x in xs track by x.id"` | `nt-for="x in xs track by x.id"` (loop variable `index`, not `$index`) |
| `ng-repeat="(k, v) in obj"` | does not exist (arrays and iterables only) |
| `ng-if`, `ng-show`, `ng-hide` | `nt-if`, `nt-show`, `nt-hide` |
| `ng-else`, `ng-switch` | do not exist |
| `ng-model` | `nt-model` (no `ng-model-options`, no `$dirty`/`$valid`, text and number inputs give strings) |
| `ng-click="fn($event)"` | `nt-click="fn(args)"`: the **element** is passed last, **no event object, no `$event`** |
| `ng-change` | `nt-change` (the native `change` event, not on every keystroke) |
| `ng-class="{active: on}"` | `nt-class="{'active': on}"` (single-quoted names required) |
| `ng-style` | `nt-style="{'width': w + 'px'}"` |
| `ng-bind`, `ng-bind-html` | `nt-text`, `nt-html` (sanitized by default) |
| `ng-href` | `nt-link` (or just `href="{{ x }}"`) |
| `ng-disabled`, `ng-readonly`, `ng-maxlength` | `nt-disabled`, `nt-readonly`, `nt-maxlength` |
| `ng-controller`, `$scope` | no `$scope`: you mount a plain object. `app.controller` and `spawn` for controller classes |
| `{{ value \| filter }}` with built-in filters (`date`, `currency`, `orderBy`, `limitTo`, ...) | `{{ value \| filter }}` syntax exists, but **no filters are built in**. `date(value, format)` is a built-in *function* |
| digest cycle, `$apply`, `$watch(fn, true)` | none: property setters notify listeners ([Reactivity](../concepts/reactivity.md)) |
| `$http`, `$q`, `$timeout`, `$routeProvider`, `$resource` | none. Use `fetch`, `Promise`, `setTimeout` and your own router |
| `angular.module(...).directive/service/factory/provider` | `app.directive`, `app.service` (classes), no `factory`/`provider`/`module` |
| `.component()`, `templateUrl`, `$ctrl`, `$onChanges` | `spawn({ controller, bindings }, locals)` with `$onInit` and `$onDestroy` only |
| `::value` one-time binding | `::value` (same idea) |
| `{{ obj.method() }}` | not allowed in expressions |

What is the same: attribute-based directives, `{{ }}` interpolation in text and attributes, dependency injection by parameter name (with `$inject` for minifiers), `track by`, one-time bindings, isolated scopes for rows (`Object.create(parent)`).

## Rules for AI assistants

When a user brings AngularJS code, convert it with this table, **say what has no equivalent**, and never output `ng-*` attributes, `$scope`, `$apply` or `$http` as if they worked.
