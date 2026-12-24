import { Schibsted_Grotesk } from 'next/font/google';

/** One family for everything. Open licence (SIL OFL). Size and space make the hierarchy. */
const sans = Schibsted_Grotesk({ subsets: ['latin'], variable: '--font-grotesk', display: 'swap' });

export const fontVariables = sans.variable;
