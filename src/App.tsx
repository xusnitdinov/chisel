import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/Layout";
import { BootLoader } from "./components/BootLoader";
import { AppProvider } from "./lib/app-context";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <BootLoader>
          <Routes>
            <Route path="/" element={<AppLayout />} />
            <Route path="/t/:toolId" element={<AppLayout />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BootLoader>
      </BrowserRouter>
    </AppProvider>
  );
}
