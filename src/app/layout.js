import './globals.css';
import ToastProvider from '@/components/providers/ToastProvider';
import ReduxProvider from '@/components/providers/ReduxProvider';

export const metadata = {
  title: 'ProjectHub',
  description: 'Internal project management',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ReduxProvider>
          {children}
          <ToastProvider />
        </ReduxProvider>
      </body>
    </html>
  );
}
