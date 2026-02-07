import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Project Showcase',
  description: 'Share and discover creative projects from around the world',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          width: '100%',
          height: '100%',
          backgroundColor: '#000',
          fontFamily:
            '-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif',
        }}
      >
        {children}
      </body>
    </html>
  );
}
