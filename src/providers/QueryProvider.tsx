import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useState } from 'react';

export interface QueryClientConfig {
  defaultOptions?: {
    queries?: {
      staleTime?: number;
      gcTime?: number;
      retry?: number | boolean;
      refetchOnWindowFocus?: boolean;
    };
    mutations?: {
      retry?: number | boolean;
    };
  };
}

export interface QueryProviderProps {
  children: ReactNode;
  config?: QueryClientConfig;
}

export function QueryProvider({ children, config }: QueryProviderProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            gcTime: 5 * 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
            ...config?.defaultOptions?.queries,
          },
          mutations: {
            retry: 1,
            ...config?.defaultOptions?.mutations,
          },
        },
        ...config,
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}

export default QueryProvider;
