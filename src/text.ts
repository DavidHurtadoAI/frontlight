import { getLanguage } from 'obsidian';

const en = {
  brightness: 'Brightness', warmth: 'Warmth', less: 'less', more: 'more',
  turnOn: 'Turn the light on', turnOff: 'Turn the light off', off: 'Off',
  open: 'Open the light panel', toggle: 'Turn the light on or off',
  brighter: 'Brighter light', dimmer: 'Dimmer light', warmer: 'Warmer light', cooler: 'Cooler light',
  light: 'Front light', lightDesc: 'Each device keeps its own light.',
  statusBar: 'Show in the status bar', statusBarDesc: 'A button with the current brightness. It opens the light panel.',
  noTheme: 'This light needs the Frontlight E Ink Reader theme, version 0.4.0 or later. Choose it in the appearance settings.',
};
const es: typeof en = {
  brightness: 'Brillo', warmth: 'Calidez', less: 'menos', more: 'más',
  turnOn: 'Encender la luz', turnOff: 'Apagar la luz', off: 'Apagada',
  open: 'Abrir el panel de luz', toggle: 'Encender o apagar la luz',
  brighter: 'Más brillo', dimmer: 'Menos brillo', warmer: 'Luz más cálida', cooler: 'Luz más fría',
  light: 'Luz frontal', lightDesc: 'Cada dispositivo guarda su propia luz.',
  statusBar: 'Mostrar en la barra de estado', statusBarDesc: 'Un botón con el brillo actual. Abre el panel de luz.',
  noTheme: 'Esta luz necesita el tema Frontlight E Ink Reader, versión 0.4.0 o posterior. Elígelo en los ajustes de apariencia.',
};

export const text = (): typeof en => (getLanguage().startsWith('es') ? es : en);
