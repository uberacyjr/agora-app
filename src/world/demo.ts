/** Demo mode, for recording the video: on when the URL has `?demo`. Its script is in src/touches/demo.ts. */
export const DEMO = new URLSearchParams(globalThis.location?.search).has('demo')
