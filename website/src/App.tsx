import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import { MasteryProvider } from "./context/MasteryContext";
import HomePage from "./pages/HomePage";
import ReaderPage from "./pages/ReaderPage";
import LibraryPage from "./pages/LibraryPage";
import SandboxPage from "./pages/SandboxPage";
import Game3DPage from "./pages/Game3DPage";
import UploaderPage from "./pages/UploaderPage";
import AssessmentsPage from "./pages/AssessmentsPage";
import AboutPage from "./pages/AboutPage";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <MasteryProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/reader" element={<ReaderPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/live-demo" element={<SandboxPage />} />
          <Route path="/game" element={<Game3DPage />} />
          <Route path="/uploader" element={<UploaderPage />} />
          <Route path="/assessments" element={<AssessmentsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </MasteryProvider>
  );
}
