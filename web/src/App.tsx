import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { ToastProvider } from "./components/Toast";
import { Customer } from "./pages/Customer";
import { Library } from "./pages/Library";
import { Orders } from "./pages/Orders";
import { Reception } from "./pages/Reception";
import { Today } from "./pages/Today";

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

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route element={<AppShell />}>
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
  );
}
