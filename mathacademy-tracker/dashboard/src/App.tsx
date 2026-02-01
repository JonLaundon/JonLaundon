import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Overview from './pages/Overview';
import Performance from './pages/Performance';
import Topics from './pages/Topics';
import Courses from './pages/Courses';
import Sessions from './pages/Sessions';

export default function App() {
  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/performance" element={<Performance />} />
          <Route path="/topics" element={<Topics />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/sessions" element={<Sessions />} />
        </Routes>
      </main>
    </div>
  );
}
