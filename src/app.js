// ============================================================================
//  nitro-framework - NitroApp (the central hub)
//
//  The app is the place where everything meets:
//    - registries:   service / directive / filter / function / controller / use(plugin)
//    - lifecycle:    mount, isolated contexts (one per mounted element), destroy
//    - scanning:     detectElements walks the DOM, compiles directives, binds {{ }}
//    - events:       on / broadcast between the parts of one context
//    - reactivity:   watch / notify ... are the public face of the ReactiveEngine
//                    (core/reactivity). The app only forwards to it.
//
//  The core knows nothing about your application. Anything specific to it (modules, API, calendars, ...)
//  is added from outside with app.service / directive / filter / function / use.
//
//  Typical use:
//      const app = createApp();               // see create-app.js
//      app.mount('#app', { name: 'John' });
// ============================================================================

import { trim } from './utils/string.util.js'
import { ReactiveEngine } from './core/reactivity/reactive-engine.js'

export class NitroApp {
    constructor() {
        this._services = {}
        this._controllers = {}
        this._directives = {}

        this._events = new Map()
        this._paramCache = new WeakMap() // function -> parameter names (dependency injection)

        this._children = new Set() // contexts created from this one (see createIsolatedContext)
        this._reactive = new ReactiveEngine(this)
    }

    //#region Registers Services & Directives & etc

    service(name, def) {
        const resolved = this._resolveDependencies(def)
        this._services[name] = new def(...resolved)
        return this
    }

    directive(name, def) {
        this._directives[name] = def
        return this
    }

    // filter(value, args[]) - used as:  {{ value | name:arg1:arg2 }}
    filter(name, def) {
        const expressionService = this._services['expressionService']
        expressionService.filters[name] = def
        return this
    }

    // function(...args) - used inside any expression:  {{ name(a, b) }}  nt-if="!isEmpty(x)"
    // Can be registered from anywhere (extensions, pages, tests), also after startup.
    function(name, def) {
        if (typeof def !== 'function') throw new TypeError(`function "${name}" must be a function.`)

        const expressionService = this._services['expressionService']
        expressionService.functions[name] = def
        return this
    }

    controller(name, def) {
        this._controllers[name] = def
        return this
    }

    // use(plugin) - a plugin registers several parts in one call.
    //   plugin = function(app, options)   or   { install(app, options) }
    use(plugin, options) {
        if (typeof plugin === 'function') plugin(this, options)
        else if (plugin && typeof plugin.install === 'function') plugin.install(this, options)
        else throw new TypeError('use(): a plugin must be a function or an object with install(app).')
        return this
    }

    hasController(name) {
        return !!this._controllers[name]
    }

    // Build a controller (by registered name) or any class with its dependencies injected.
    //   - `app` is the app this method is called on (a context gives its controller its own context)
    //   - a name found in `locals` is injected from there (values that belong to this one instance),
    //     any other name is a service:   ctx.create(GridController, { field, element })
    create(def, locals) {
        const Class = typeof def === 'string' ? this._controllers[def] : def
        if (!Class) throw new Error(`Controller ${def} not found`)

        return new Class(...this._resolveDependencies(Class, locals))
    }

    // Build a controller in a context of its own, linked to this one (a "component": one controller per element).
    //   const view = moduleApp.spawn({ bindings: ['field', 'element'], controller: GridController }, { field, element });
    //   view.controller   the instance      view.destroy()   runs $onDestroy and removes every watch it made
    // `def` is a class, or { controller, bindings }. Every name in `bindings` is copied from `locals` onto the
    // controller BEFORE $onInit (not yet inside the constructor); a name missing from `locals` throws.
    // The hooks are optional: $onInit() runs right after that, $onDestroy() when the context is destroyed
    // (also when the parent context is destroyed).
    spawn(def, locals) {
        const { controller: Class, bindings = [] } = typeof def === 'function' ? { controller: def } : def
        const context = this.createIsolatedContext()

        try {
            const controller = context.create(Class, locals)

            for (const name of bindings) {
                if (!locals || !(name in locals)) throw new Error(`spawn(): binding "${name}" was not provided.`)
                controller[name] = locals[name]
            }

            // set only now: a controller that failed before $onInit must not get $onDestroy
            context.controller = controller
            context._callHook('$onInit', true)
        } catch (error) {
            context.destroy()
            throw error
        }

        return context
    }
    //#endregion

    //#region Setup & Initializer

    // Start the app on one element. Returns the context that owns the page part:
    //   const view = app.mount('#app', scope);   ...   view.destroy();
    // options.controller  optional object handed to directives (nt-click can call its methods)
    // options.context     optional context created earlier with createIsolatedContext()
    mount(target, scope, options = {}) {
        const element = typeof target === 'string' ? document.querySelector(target) : target
        if (!element) throw new Error(`mount(): element "${target}" was not found.`)

        const context = options.context || this.createIsolatedContext()
        context.controller = options.controller
        context.detectElements(element, scope, options.controller, true)

        return context
    }

    /**
     * @returns {NitroApp}
     */
    createIsolatedContext() {
        const isolated = Object.create(Object.getPrototypeOf(this))

        // shared (read-only after startup)
        isolated._services = this._services
        isolated._directives = this._directives
        isolated._controllers = this._controllers
        isolated._paramCache = this._paramCache

        // private to this mounted element
        isolated._events = new Map()
        isolated._children = new Set()
        isolated._reactive = new ReactiveEngine(isolated)

        // a context lives inside the one that created it: destroying the parent destroys it too
        isolated._parent = this
        this._children.add(isolated)

        return isolated
    }

    // Remove every listener created through this context (call when the mounted element is removed from the page).
    // Contexts created from this one are destroyed first. Safe to call more than once.
    destroy() {
        if (this._destroyed) return
        this._destroyed = true

        for (const child of Array.from(this._children)) child.destroy()
        this._children.clear()

        this._callHook('$onDestroy')
        this._reactive.destroy()
        this._events.clear()

        this._parent?._children.delete(this)
    }

    //#endregion

    //#region Scan Elements

    detectElements(element, scope, controller, isRoot = true, skipSelfDirection = '') {
        if (!element || !element.attributes) return

        if (!isRoot && element.hasAttribute('nt-controller')) return

        const attrs = element.attributes
        const directives = []
        let isTerminal = false

        // collect directives
        for (let i = 0; i < attrs.length; i++) {
            const attr = attrs[i]
            if (attr.name === skipSelfDirection) continue

            const defFactory = this._directives[attr.name]
            if (defFactory) {
                const resolved = this._resolveDependencies(defFactory)
                const def = defFactory(...resolved)
                directives.push({ name: attr.name, value: attr.value, def })
            }
        }

        // compile directives (without mutation public DOM)
        if (directives.length > 0) {
            directives.sort((a, b) => (b.def.priority || 0) - (a.def.priority || 0))

            for (const dir of directives) {
                if (typeof dir.def.compile === 'function') {
                    if (!dir.def.terminal) this.bindAttributes(element, scope)

                    const stop = dir.def.compile(this._getAttributesObject(element), element, scope, controller)

                    if (dir.def.terminal) {
                        isTerminal = true
                        break
                    }

                    if (stop === false) return
                }
            }
        } else this.bindAttributes(element, scope)

        // The terminal only closes further traversal.
        if (isTerminal) return
        else this._bindTextNodes(element, scope) // Now that the scope is valid -> interpolation

        const children = Array.from(element.children)
        for (const child of children) {
            this.detectElements(child, scope, controller, false)
        }
    }

    // Public: turns a text with {{ }} into the final text using `scope`.
    //   app.interpolate('/page?id={{ row.Id }}', scope)  ->  '/page?id=9'     (a missing value gives '')
    // Errors inside one expression never break the page.
    interpolate(template, scope) {
        const expressionService = this._services['expressionService']

        return template.replace(NitroApp.INTERPOLATION, (_, expr) => {
            try {
                return expressionService.evaluateExpression(trim(expr), scope) ?? ''
            } catch (error) {
                console.error(`Interpolation "{{ ${trim(expr)} }}" failed:`, error)
                return ''
            }
        })
    }

    // Public: re-run `render` whenever any path used inside the {{ }} of `template` changes
    watchTemplate(template, scope, render) {
        const expressionService = this._services['expressionService']
        const seen = new Set()
        const re = new RegExp(NitroApp.INTERPOLATION.source, 'g')
        let match

        while ((match = re.exec(template))) {
            const paths = expressionService.extractPropertyPaths(trim(match[1])) ?? []
            for (const path of paths) {
                if (seen.has(path)) continue
                seen.add(path)
                this.watch(path, scope, render)
            }
        }
    }

    // Reactive text interpolation. Put nt-once on an element to evaluate its {{ }} one time only.
    _bindTextNodes(element, scope) {
        const once = element.hasAttribute('nt-once')

        Array.from(element.childNodes).forEach((node) => {
            if (node.nodeType !== 3 /* TEXT_NODE */ || node.__nt_tpl !== undefined) return

            const template = node.nodeValue
            if (template.indexOf('{{') < 0) return // fast path: no interpolation

            node.__nt_tpl = template // also prevents binding the same node twice

            const render = () => {
                const text = this.interpolate(template, scope)
                if (node.nodeValue !== text) node.nodeValue = text
            }

            render()
            if (!once) this.watchTemplate(template, scope, render)
        })
    }

    // Reactive attribute interpolation (class="btn {{type}}", href="/p/{{id}}", ...).
    // Attributes that are directives (nt-model, nt-for, ...) are evaluated once: a directive has
    // already consumed its value and cannot be re-compiled.
    bindAttributes(element, scope) {
        const once = element.hasAttribute('nt-once')

        for (const attr of Array.from(element.attributes)) {
            if (attr.value.indexOf('{{') < 0) continue // fast path

            const name = attr.name
            const template = attr.value
            const bound = element.__nt_attrs || (element.__nt_attrs = {})
            if (bound[name]) continue // already bound (value may legitimately contain "{{")
            bound[name] = true
            ;(element.__nt_attr_tpl || (element.__nt_attr_tpl = {}))[name] = template // a directive may need the original text (nt-link)

            let prevClasses = null

            const render = () => {
                const value = this.interpolate(template, scope)

                if (name === 'class' && prevClasses !== null) {
                    // diff instead of overwrite: keep classes that nt-class added
                    const next = value.split(/\s+/).filter(Boolean)
                    for (const c of prevClasses) if (next.indexOf(c) < 0) element.classList.remove(c)
                    for (const c of next) element.classList.add(c)
                    prevClasses = next
                } else if (name === 'style' && element.style) {
                    // keep the display value that nt-show / nt-hide manage
                    const display = element.style.display
                    element.setAttribute('style', value)
                    if (display && !element.style.display) element.style.display = display
                } else {
                    if (element.getAttribute(name) !== value) element.setAttribute(name, value)
                    if (name === 'class') prevClasses = value.split(/\s+/).filter(Boolean)
                }
            }

            render()
            if (!once && !this._directives[name]) this.watchTemplate(template, scope, render)
        }
    }

    //#endregion

    //#region Reactive Data & Paths (forwarded to the ReactiveEngine)

    // Watch a path ("a.b.c", "rows[0].name", "row[col.Name]").
    // callback(newValue, oldValue) runs when the value at the path changes (a new object counts as a change).
    // To react to a change INSIDE an object, watch the path of that property. Returns a function that removes the watch.
    watch(expr, scope, callback) {
        return this._reactive.listen(expr, scope, callback)
    }

    // How many watches are alive in this context and in the contexts created from it (components included).
    // Use it to see what a page really costs:  console.log(view.getWatchCount())
    getWatchCount() {
        let count = this._reactive.watchCount
        for (const child of this._children) count += child.getWatchCount()
        return count
    }

    // Everything subscribed with `scope` (or a child of it) is removed when the returned function is called.
    createScopeLife(scope) {
        return this._reactive.createScopeLife(scope)
    }

    resolvePropReference(path, scope) {
        return this._reactive.resolvePropReference(path, scope)
    }

    // Write a value by path. Listeners are notified by the setter when the value really changes.
    updateModel(expr, value, scope) {
        this._reactive.updateModel(expr, value, scope)
    }

    // Manually tell listeners that `expr` changed (e.g. after mutating an object in place)
    notify(expr, scope) {
        this._reactive.notify(expr, scope)
    }

    notifyResolved(parent, key, force = true) {
        this._reactive.notifyResolved(parent, key, force)
    }

    //#endregion

    //#region Broadcasting Data

    on(eventName, callback) {
        if (!this._events.has(eventName)) this._events.set(eventName, new Set())

        const listeners = this._events.get(eventName)
        listeners.add(callback)

        return () => listeners.delete(callback)
    }

    broadcast(eventName, ...args) {
        const listeners = this._events.get(eventName)
        if (!listeners) return

        for (const callback of Array.from(listeners)) {
            try {
                callback(...args)
            } catch (error) {
                console.error(`Error in listener for "${eventName}":`, error)
            }
        }
    }

    clearListeners(eventName) {
        if (eventName) this._events.delete(eventName)
        else this._events.clear()
    }

    //#endregion

    //#region Private Methods

    _resolveDependencies(fn, locals) {
        return this._getParamNames(fn).map((name) =>
            name === 'app' ? this : locals && name in locals ? locals[name] : this._services[name],
        )
    }

    // Calls controller.<name>() if it exists; a failing hook is logged and never stops the others
    // Calls controller.<name>() if it exists. An error is logged; with `rethrow` a synchronous error is
    // thrown to the caller instead (spawn uses it for $onInit, so a component that fails to start is not kept).
    _callHook(name, rethrow) {
        const hook = this.controller?.[name]
        if (typeof hook !== 'function') return

        try {
            const result = hook.call(this.controller)
            if (result && typeof result.catch === 'function')
                result.catch((error) => console.error(`${name} failed:`, error))
        } catch (error) {
            if (rethrow) throw error
            console.error(`${name} failed:`, error)
        }
    }

    // Parameter names are read from the function source once and cached.
    // If you ever minify with name mangling, declare `Fn.$inject = ['app', 'expressionService']` instead.
    _getParamNames(func) {
        if (func.$inject) return func.$inject

        let names = this._paramCache.get(func)
        if (!names) {
            const fnStr = func.toString().replace(/\/\*[\s\S]*?\*\//g, '')
            names = fnStr.slice(fnStr.indexOf('(') + 1, fnStr.indexOf(')')).match(/([^\s,]+)/g) || []
            this._paramCache.set(func, names)
        }
        return names
    }

    _getAttributesObject(el) {
        return Array.from(el.attributes).reduce((acc, a) => {
            acc[a.name.replace(/^data-/, '')] = a.value
            return acc
        }, {})
    }

    //#endregion
}

// {{ expression }} inside text and attributes (used with String.replace only; loops copy it).
// Assigned here instead of "static INTERPOLATION = ..." because static class fields are ES2022 syntax
// and the source files must stay valid ES2020.
NitroApp.INTERPOLATION = /{{\s*([^}]+)\s*}}/g
