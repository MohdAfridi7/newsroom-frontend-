import { configure } from '@testing-library/react';
window.scrollTo = () => {};
configure({ asyncUtilTimeout: 6000 });
// jsdom has no IntersectionObserver (framer-motion whileInView): fire "visible" immediately.
globalThis.IntersectionObserver = class { constructor(cb) { this.cb = cb; } observe(el) { setTimeout(() => this.cb([{ isIntersecting: true, target: el, intersectionRatio: 1 }], this), 0); } unobserve() {} disconnect() {} takeRecords() { return []; } };
