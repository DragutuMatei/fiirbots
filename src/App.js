import React from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, isAdminEmail } from './firebase';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Impact from './components/Impact';
import Research from './components/Research';
import Projects from './components/Projects';
import Competitions from './components/Competitions';
import Events from './components/Events';
import Support from './components/Support';
import Team from './components/Team';
import Contact from './components/Contact';
import Login from './admin/Login';
import AdminDashboard from './admin/Admin';
import AddProject from './admin/AddProject';
import AddTeamMember from './admin/AddTeamMember';
import AddCompetition from './admin/AddCompetition';
import Recrutari from './components/Recrutari';
import EditProject from './admin/EditProject';
import RedirectPage from './components/Redirect';
import EditCompetition from './admin/EditCompetition';
import EditTeamMember from './admin/EditTeamMember';

function Home() {
  return (
    <>
      <Hero />
      <About />
      <Impact />
      <Projects />
      <Research />
      <Competitions />
      <Events />
      <Team />
      <Support />
      <Contact />
    </>
  );
}

function ProtectedRoute({ children }) {
  const [user, loading] = useAuthState(auth);
  const navigate = useNavigate();

  if (loading) return <div>Se încarcă...</div>;

  if (!user || !isAdminEmail(user.email)) {
    navigate('/login');
    return null;
  }

  return children;
}

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/despre" element={<About />} />
        <Route path="/proiecte" element={<Projects />} />
        <Route path="/competitii" element={<Competitions />} />
        <Route path="/evenimente" element={<Events />} />
        <Route path="/echipa" element={<Team />} />
        <Route path="/sustine" element={<Support />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/recrutari" element={<Recrutari />} />
        <Route path="/redirect" element={<RedirectPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/add-project"
          element={
            <ProtectedRoute>
              <AddProject />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/add-team-member"
          element={
            <ProtectedRoute>
              <AddTeamMember />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/edit/:id"
          element={
            <ProtectedRoute>
              <EditProject />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/add-competition"
          element={
            <ProtectedRoute>
              <AddCompetition />
            </ProtectedRoute>
          }
        />
        <Route path="/admin/edit-competition/:id" element={<ProtectedRoute><EditCompetition /></ProtectedRoute>} />
        <Route path="/admin/edit-member/:id" element={<ProtectedRoute><EditTeamMember /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

export default App;