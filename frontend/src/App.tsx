import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, CalendarDays, Wallet, User, LogOut } from 'lucide-react';
import { useAuthStore } from './store/useAuthStore';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { CreateTrip } from './pages/CreateTrip';
import { MyTrips } from './pages/MyTrips';
import { ItineraryBuilder } from './pages/ItineraryBuilder';
import { Profile } from './pages/Profile';
import { Discover } from './pages/Discover';
import './App.css';

const HomePlaceholder = () => (
  <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <h1 className="text-gradient" style={{ fontSize: '4rem', marginBottom: '1rem' }}>
        Traveloop
      </h1>
      <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '2rem', maxWidth: '600px', margin: '0 auto 3rem auto' }}>
        Plan, organize, and experience your dream multi-city trips with ease. The future of travel planning is here.
      </p>
      <Link to="/create-trip" className="btn btn-primary" style={{ fontSize: '1.1rem' }}>
        Plan New Trip
      </Link>
    </motion.div>

    <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', marginTop: '5rem', flexWrap: 'wrap' }}>
      {[
        { icon: Compass, title: 'Multi-City', desc: 'Seamlessly add and organize stops' },
        { icon: CalendarDays, title: 'Itinerary Builder', desc: 'Drag, drop, and plan your days', link: '/my-trips' },
        { icon: Wallet, title: 'Budget Tracker', desc: 'Stay on top of your expenses', link: '/my-trips' }
      ].map((feature, i) => (
        <Link to={feature.link || '/create-trip'} key={i} style={{ textDecoration: 'none', color: 'inherit' }}>
          <motion.div 
            className="glass"
            style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', minWidth: '250px', textAlign: 'left', cursor: 'pointer' }}
            whileHover={{ y: -5 }}
          >
            <feature.icon size={32} color="var(--color-primary)" style={{ marginBottom: '1rem' }} />
            <h3 style={{ marginBottom: '0.5rem' }}>{feature.title}</h3>
            <p style={{ color: 'var(--text-muted)' }}>{feature.desc}</p>
          </motion.div>
        </Link>
      ))}
    </div>
  </div>
);

const Navbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="glass" style={{ padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100 }}>
      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Compass color="var(--color-primary)" size={28} />
        <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.5rem', color: 'var(--text-main)' }}>Traveloop</span>
      </Link>
      
      <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        <Link to="/discover" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: 500 }}>Discover</Link>
      </div>

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        {user ? (
          <>
            <Link to="/my-trips" className="btn btn-outline">My Trips</Link>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: '1rem' }}>
              <span style={{ fontWeight: 600 }}>{user.name}</span>
              <button onClick={handleLogout} className="btn" style={{ padding: '0.5rem', background: 'transparent', border: 'none', color: 'var(--text-muted)' }}>
                <LogOut size={24} />
              </button>
            </div>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline">Log In</Link>
            <Link to="/signup" className="btn btn-primary">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
};

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePlaceholder />} />
        <Route path="/discover" element={<Discover />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/create-trip" element={<CreateTrip />} />
        <Route path="/my-trips" element={<MyTrips />} />
        <Route path="/trip/:id" element={<ItineraryBuilder />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <Router>
      <div className="app-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-main)' }}>
        <Navbar />
        <main style={{ flex: 1 }}>
          <AnimatedRoutes />
        </main>
      </div>
    </Router>
  );
}

export default App;
