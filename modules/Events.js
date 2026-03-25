/**
 * Events.js — pub/sub simples
 */

const _listeners = {};

export const Events = {
  on(event, fn) {
    (_listeners[event] = _listeners[event] || []).push(fn);
  },
  off(event, fn) {
    if (!_listeners[event]) return;
    _listeners[event] = _listeners[event].filter(f => f !== fn);
  },
  emit(event, data) {
    (_listeners[event] || []).forEach(fn => fn(data));
  },
};
