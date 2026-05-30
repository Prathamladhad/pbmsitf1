import React from 'react';
import './globals.css';
import { DashboardProvider } from '@/context/DashboardContext';

export const metadata = {
  title: 'NeuroAdapt — Dyslexia-Friendly Textbook Reader',
  description: 'An offline-first AI application designed to transform NCERT textbook chapters into dyslexia-friendly reading experiences for Indian government school students.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Force responsive viewport scaling without breaking zoom configurations */}
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>
        <DashboardProvider>
          {children}
        </DashboardProvider>
      </body>
    </html>
  );
}
