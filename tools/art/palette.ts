/** Shared colour ramps, darkest first. Every sprite draws from these. */

export type Ramp = readonly [string, string, string, string, string];

export const INK = '#241a2e';
export const SHADOW = '#1a102840';

export const WOOD: Ramp = ['#4a2838', '#77433f', '#a5653f', '#cf9254', '#edc383'];
export const DARKWOOD: Ramp = ['#2e1b2e', '#4b2a38', '#6d3f41', '#8f5a4b', '#b57f5c'];
export const PINE: Ramp = ['#6b4434', '#a06c42', '#cb9857', '#e6bf7c', '#f8e0a8'];
export const STEEL: Ramp = ['#34364f', '#565b78', '#8089a3', '#adb8c9', '#dde6ea'];
export const CREAM: Ramp = ['#8a7468', '#b9a189', '#dcc8a6', '#f0e3c4', '#fff8e3'];
export const TEAL: Ramp = ['#153a4e', '#1f5c6b', '#2f8587', '#55b3a0', '#9bdcbc'];
export const RED: Ramp = ['#551d35', '#8a2b3c', '#c24545', '#e57558', '#f7ac7f'];
export const GOLD: Ramp = ['#7a4526', '#b5702c', '#e3a33b', '#f8cf60', '#fff0a3'];
export const BLUE: Ramp = ['#1d2450', '#2c4282', '#3f6cb5', '#66a0da', '#a9d6f0'];
export const PLUM: Ramp = ['#2d1b41', '#4a2b5e', '#70437c', '#9d6599', '#cf98b9'];
export const GREEN: Ramp = ['#17403a', '#24643f', '#3e8d47', '#72b553', '#b4d86f'];
export const STONE: Ramp = ['#3d3849', '#5e5766', '#857c85', '#aea4a4', '#d6ccc2'];
