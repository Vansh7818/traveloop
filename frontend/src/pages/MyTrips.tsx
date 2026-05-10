import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Calendar } from 'lucide-react';

interface Trip {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
}

export const MyTrips = () => {
  const { user } = useAuthStore();
  const [trips, setTrips] = useState<Trip[]>([]);

  useEffect(() => {
    // Fetch all trips for now (in a real app, filter by user.id on backend)
    fetch('http://localhost:3000/api/trips')
      .then(res => res.json())
      .then(data => {
        // Simple filter on frontend for prototype
        if (user) {
          setTrips(data.filter((t: any) => t.userId === user.id));
        }
      });
  }, [user]);

  if (!user) {
    return (
      <div style={{ padding: '4rem', textAlign: 'center' }}>
        <h2>Please <Link to="/login" style={{ color: 'var(--color-primary)' }}>Log In</Link> to view your trips.</h2>
      </div>
    );
  }

  return (
    <div style={{ padding: '4rem 2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '2.5rem' }}>My Trips</h2>
        <Link to="/create-trip" className="btn btn-primary">Plan New Trip</Link>
      </div>

      {trips.length === 0 ? (
        <div className="glass" style={{ padding: '4rem', textAlign: 'center', borderRadius: 'var(--radius-lg)' }}>
          <h3 style={{ marginBottom: '1rem' }}>No trips planned yet!</h3>
          <p style={{ color: 'var(--text-muted)' }}>It's time to start dreaming. Click the button above to create your first itinerary.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
          {trips.map((trip, i) => (
            <Link to={`/trip/${trip.id}`} key={trip.id} style={{ textDecoration: 'none', color: 'inherit' }}>
              <motion.div 
                className="glass"
                style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', cursor: 'pointer' }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -5 }}
              >
              <div style={{ height: '150px', background: 'var(--gradient-brand)', opacity: 0.8 }}></div>
              <div style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{trip.name}</h3>
                {trip.description && <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{trip.description}</p>}
                
                <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Calendar size={14} />
                    {new Date(trip.startDate).toLocaleDateString()}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <MapPin size={14} />
                    View Plan
                  </div>
                </div>
              </div>
            </motion.div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
