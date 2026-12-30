import type { Metadata } from 'next';
import type { ReactNode } from 'react';
export const metadata:Metadata={title:'The Runway Edit — Samiz AI Portfolio',description:'An independent fashion showroom interaction demo. No checkout or payment.'};
export default function Layout({children}:{children:ReactNode}){return <html lang="en" dir="ltr"><body style={{margin:0}}>{children}</body></html>}
