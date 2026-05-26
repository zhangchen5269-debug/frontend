import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { LayoutProvider } from '@/providers/LayoutProvider';
import { QueryProvider } from '@/providers/QueryProvider';
import { AuthProvider } from '@/auth';
import { AuthTokenProvider } from '@/providers/AuthTokenProvider';
import { AppRoutes } from '@/routes';
import { ToastContainer } from '@/components/feedback';

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <QueryProvider>
          <AuthProvider>
            <AuthTokenProvider>
              <LayoutProvider>
                <AppRoutes />
                <ToastContainer position="top-right" />
              </LayoutProvider>
            </AuthTokenProvider>
          </AuthProvider>
        </QueryProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
