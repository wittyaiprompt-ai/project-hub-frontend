import './globals.css';
import ToastProvider from '@/components/providers/ToastProvider';

export const metadata = {
  title: 'ProjectHub',
  description: 'Internal project management',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <ToastProvider />
      </body>
    </html>
  );
}
