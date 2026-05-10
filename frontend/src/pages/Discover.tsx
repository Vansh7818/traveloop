import { motion } from 'framer-motion';
import { Search, MapPin, Star } from 'lucide-react';
import { useState } from 'react';

const MOCK_DESTINATIONS = [
  { id: 1, name: 'Tokyo, Japan', desc: 'Neon lights and ancient temples.', rating: 4.9, cost: '$$$' },
  { id: 2, name: 'Paris, France', desc: 'The city of love and art.', rating: 4.8, cost: '$$$$' },
  { id: 3, name: 'Bali, Indonesia', desc: 'Tropical beaches and spiritual retreats.', rating: 4.7, cost: '$$' },
  { id: 4, name: 'New York City, USA', desc: 'The city that never sleeps.', rating: 4.8, cost: '$$$$' },
  { id: 5, name: 'Cape Town, South Africa', desc: 'Mountains meeting the ocean.', rating: 4.9, cost: '$$' },
  { id: 6, name: 'Rome, Italy', desc: 'Walk through ancient history.', rating: 4.8, cost: '$$$' }
];

export const Discover = () => {
  const [search, setSearch] = useState('');

  const filteredDestinations = MOCK_DESTINATIONS.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      style={{ padding: '4rem 2rem', maxWidth: '1200px', margin: '0 auto' }}
    >
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>Explore the World</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', marginBottom: '2rem' }}>Discover your next adventure and start planning.</p>
        
        <div style={{ position: 'relative', maxWidth: '600px', margin: '0 auto' }}>
          <Search size={24} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input 
            type="text" 
            placeholder="Search for a city or destination..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '1.25rem 1.25rem 1.25rem 3.5rem', 
              fontSize: '1.1rem',
              borderRadius: '2rem',
              border: '2px solid transparent',
              background: 'var(--bg-surface)',
              boxShadow: 'var(--shadow-md)',
              outline: 'none',
              transition: 'all 0.3s'
            }} 
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
        {filteredDestinations.map((dest, i) => (
          <motion.div 
            key={dest.id}
            className="glass"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -10, scale: 1.02 }}
            style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', cursor: 'pointer' }}
          >
            <div style={{ height: '200px', background: 'var(--gradient-brand)', opacity: 0.8, position: 'relative' }}>
              <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'white', padding: '0.25rem 0.75rem', borderRadius: '1rem', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Star size={14} color="#f59e0b" fill="#f59e0b" /> {dest.rating}
              </div>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={20} color="var(--color-primary)" /> {dest.name}
              </h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>{dest.desc}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600, color: 'var(--color-secondary)' }}>{dest.cost}</span>
                <button className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>Add to Plan</button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};
