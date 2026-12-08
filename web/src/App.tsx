import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppShell } from "./components/AppShell";
import { ToastProvider } from "./components/Toast";
import { getToken } from "./api/auth";
import { Customer } from "./pages/Customer";
import { Library } from "./pages/Library";
import { Login } from "./pages/Login";
import { Orders } from "./pages/Orders";
import { Reception } from "./pages/Reception";
import { Today } from "./pages/Today";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function NotFound() {
  return (
    <div className="page">
      <div className="card empty" style={{ marginTop: 60 }}>
        <h2>页面不存在</h2>
        <p>可能链接已经变化。回到今日继续接待。</p>
      </div>
    </div>
  );
}

function RequireAuth({ children }: { children: ReactNode }) {
  const location = useLocation();
  if (!getToken()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ToastProvider>
          <Routes>
            <Route path="login" element={<Login />} />
            <Route
              element={
                <RequireAuth>
                  <AppShell />
                </RequireAuth>
              }
            >
              <Route index element={<Navigate to="/today" replace />} />
              <Route path="today" element={<Today />} />
              <Route path="reception" element={<Reception />} />
              <Route path="reception/:customerId" element={<Reception />} />
              <Route path="library" element={<Library />} />
              <Route path="customers" element={<Customer />} />
              <Route path="customers/:customerId" element={<Customer />} />
              <Route path="orders" element={<Orders />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </ToastProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}