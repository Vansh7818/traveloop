import { useAuthStore } from '../store/useAuthStore';
import { motion } from 'framer-motion';
import { User as UserIcon, Mail, Map, Award } from 'lucide-react';

export const Profile = () => {
  const { user } = useAuthStore();

  if (!user) return <div style={{ padding: '4rem', textAlign: 'center' }}>Loading...</div>;

  return (
    <div style={{ padding: '4rem 2rem', maxWidth: '800px', margin: '0 auto' }}>
      <motion.div 
        className="glass"
        style={{ padding: '3rem', borderRadius: 'var(--radius-lg)', textAlign: 'center', position: 'relative', overflow: 'hidden' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '150px', background: 'var(--gradient-brand)', opacity: 0.8, zIndex: 0 }}></div>
        
        <div style={{ position: 'relative', zIndex: 1, marginTop: '50px' }}>
          <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: 'white', margin: '0 auto 1.5rem', display: 'flex', justifyContent: 'center', alignItems: 'center', border: '4px solid var(--bg-surface)' }}>
            <UserIcon size={64} color="var(--color-primary)" />
          </div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{user.name}</h1>
          <p style={{ color: 'var(--text-muted)', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
            <Mail size={16} /> {user.email}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '3rem' }}>
          <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
            <Map size={32} color="var(--color-secondary)" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Explorer</h3>
            <p style={{ color: 'var(--text-muted)' }}>Status</p>
          </div>
          <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
            <Award size={32} color="var(--color-accent)" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Pro Planner</h3>
            <p style={{ color: 'var(--text-muted)' }}>Badge</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
