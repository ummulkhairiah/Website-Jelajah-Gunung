import './dns_preload.js';
import './globals.css';
import { AuthProvider } from '../components/AuthProvider';
import AppHeader from '../components/AppHeader';

export const metadata = {
  title: 'Jelajah Gunung',
  description: 'Platform Direktori Visual dengan Generative AI untuk Sintesis Deskripsi Jalur dan Tips Pendakian Otomatis',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen flex flex-col bg-slate-50">
        <AuthProvider>
          <AppHeader />

          <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </main>

          <footer className="bg-slate-950 text-slate-400 py-6 border-t border-slate-900 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm md:flex md:justify-between items-center">
              <p>© {new Date().getFullYear()} Jelajah Gunung. Platform Direktori Visual dengan Generative AI.</p>
              <p className="mt-2 md:mt-0 text-slate-500">Mendukung Sintesis Deskripsi & Tips Otomatis</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
