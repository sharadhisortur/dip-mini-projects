import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';
import Home from './pages/Home';
import Project01 from './pages/projects/Project01';
import Project02 from './pages/projects/Project02';
import Project03 from './pages/projects/Project03';
import Project04 from './pages/projects/Project04';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/project/01" element={<Project01 />} />
          <Route path="/project/02" element={<Project02 />} />
          <Route path="/project/03" element={<Project03 />} />
          <Route path="/project/04" element={<Project04 />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
