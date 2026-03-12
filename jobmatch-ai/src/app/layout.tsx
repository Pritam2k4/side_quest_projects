import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'JobMatch AI — Resume-Powered Job Search',
  description: 'Upload your PDF resume and get ranked job matches from LinkedIn, Indeed, Internshala, Glassdoor & Google Jobs.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
