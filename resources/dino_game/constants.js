

export const IS_IOS = /CriOS/.test(window.navigator.userAgent);

export const IS_HIDPI = window.devicePixelRatio > 1;

export const IS_MOBILE = /Android/.test(window.navigator.userAgent) || IS_IOS;

export const IS_RTL = document.querySelector('html').dir === 'rtl';

/**
 * Frames per second.
 * @const
 */
export const FPS = 60;
