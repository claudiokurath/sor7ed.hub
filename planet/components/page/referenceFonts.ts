import localFont from 'next/font/local'
const body = localFont({ src: [
  { path:'../../public/design-system/fonts/Roboto-Latin-300.woff2',weight:'300' },
  { path:'../../public/design-system/fonts/Roboto-Latin-400.woff2',weight:'400' },
  { path:'../../public/design-system/fonts/Roboto-Latin-500.woff2',weight:'500' },
  { path:'../../public/design-system/fonts/Roboto-Latin-700.woff2',weight:'700' },
],variable:'--reference-body',display:'swap' })
const display = localFont({src:'../../public/design-system/fonts/Anton-Regular.ttf',weight:'400',variable:'--reference-display',display:'swap'})
const ui = localFont({src:'../../public/design-system/fonts/Jost-Latin.woff2',weight:'100 900',variable:'--reference-ui',display:'swap'})
const mono = localFont({src:'../../public/design-system/fonts/JetBrainsMono-Variable.woff2',weight:'100 800',variable:'--reference-mono',display:'swap'})
export const referenceFonts = `${body.variable} ${display.variable} ${ui.variable} ${mono.variable}`
