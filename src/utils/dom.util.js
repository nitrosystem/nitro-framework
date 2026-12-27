// ----------------------------------------------------------------------------
//  dom.util.js - general-purpose browser helpers.
//
//  These functions know nothing about Nitro Framework. They only do generic work on the browser,
//  for example checking whether an element is visible in the DOM.
// ----------------------------------------------------------------------------

/**
 * Check if element is visible in the DOM
 */
export function isElementVisible(el) {
    if (!(el instanceof Element)) return false

    // Modern API
    if (typeof el.checkVisibility === 'function') {
        return el.checkVisibility({
            checkOpacity: true,
            checkVisibilityCSS: true,
        })
    }

    // Fallback: walk up the DOM tree
    for (let current = el; current; current = current.parentElement) {
        const { display, visibility, opacity } = getComputedStyle(current)
        if (display === 'none' || visibility === 'hidden' || opacity === '0') {
            return false
        }
    }

    return true
}

/**
 * Run callback on next animation frame (optionally double-frame for layout-after-paint)
 */
export function nextAnimationFrame(fn, doubleFrame = false) {
    if (typeof requestAnimationFrame !== 'function') {
        return setTimeout(() => fn(performance.now()), 1000 / 60)
    }

    if (doubleFrame) {
        requestAnimationFrame(() => requestAnimationFrame(fn))
    } else {
        requestAnimationFrame(fn)
    }
}
