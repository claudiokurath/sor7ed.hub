import localFont from 'next/font/local'

/** Roboto Light is the SOR7ED body face. The files already ship with the site. */
export const guideBody = localFont({
  src: [
    { path: '../../app/brain-type/fonts/roboto-300.ttf', weight: '300', style: 'normal' },
    { path: '../../app/brain-type/fonts/roboto-400.ttf', weight: '400', style: 'normal' },
    { path: '../../app/brain-type/fonts/roboto-500.ttf', weight: '500', style: 'normal' },
  ],
  variable: '--font-guide-body',
  display: 'swap',
})
