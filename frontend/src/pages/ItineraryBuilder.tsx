import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, MapPin, Activity, DollarSign, CheckSquare, FileText, ListTodo, Map } from 'lucide-react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000');

interface ActivityItem { id: string; name: string; type: string; cost: number; }
interface Stop { id: string; city: string; startDate: string; endDate: string; activities: ActivityItem[]; }
interface ChecklistItem { id: string; item: string; category: string; isPacked: boolean; }
interface Note { id: string; content: string; date: string; }
interface Trip { id: string; name: string; description: string; stops: Stop[]; checklists: ChecklistItem[]; notes: Note[]; }

export const ItineraryBuilder = () => {
  const { id } = useParams<{ id: string }>();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [activeTab, setActiveTab] = useState<'itinerary' | 'budget' | 'checklist' | 'notes'>('itinerary');
  
  // Itinerary Forms state
  const [showStopForm, setShowStopForm] = useState(false);
  const [newCity, setNewCity] = useState('');
  const [newCityStart, setNewCityStart] = useState('');
  const [newCityEnd, setNewCityEnd] = useState('');
  const [activeStopId, setActiveStopId] = useState<string | null>(null);
  const [newActivityName, setNewActivityName] = useState('');
  const [newActivityCost, setNewActivityCost] = useState('');
  const [newActivityType, setNewActivityType] = useState('Sightseeing');

  // Checklist & Notes state
  const [newItemName, setNewItemName] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');

  const fetchTrip = () => {
    fetch(`http://localhost:3000/api/trips/${id}`)
      .then(res => res.json())
      .then(data => setTrip(data));
  };

  useEffect(() => { 
    fetchTrip(); 
    
    // WebSockets Real-time connection
    if (id) {
      socket.emit('join_trip', id);
      
      socket.on('trip_updated', () => {
        console.log('Real-time update received!');
        fetchTrip();
      });

      return () => {
        socket.emit('leave_trip', id);
        socket.off('trip_updated');
      };
    }
  }, [id]);

  const handleAddStop = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`http://localhost:3000/api/trips/${id}/stops`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ city: newCity, startDate: newCityStart, endDate: newCityEnd, orderIndex: trip?.stops.length || 0 })
    });
    setShowStopForm(false); setNewCity(''); setNewCityStart(''); setNewCityEnd('');
    fetchTrip();
  };

  const handleAddActivity = async (e: React.FormEvent, stopId: string) => {
    e.preventDefault();
    await fetch(`http://localhost:3000/api/trips/stops/${stopId}/activities`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newActivityName, type: newActivityType, cost: newActivityCost })
    });
    setActiveStopId(null); setNewActivityName(''); setNewActivityCost('');
    fetchTrip();
  };

  const handleAddChecklist = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`http://localhost:3000/api/trips/${id}/checklist`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ item: newItemName, category: 'General' })
    });
    setNewItemName(''); fetchTrip();
  };

  const toggleChecklist = async (itemId: string, currentStatus: boolean) => {
    await fetch(`http://localhost:3000/api/trips/checklist/${itemId}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPacked: !currentStatus })
    });
    fetchTrip();
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`http://localhost:3000/api/trips/${id}/notes`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: newNoteContent })
    });
    setNewNoteContent(''); fetchTrip();
  };

  if (!trip) return <div style={{ padding: '4rem', textAlign: 'center' }}>Loading...</div>;

  const totalCost = trip.stops.reduce((acc, stop) => acc + stop.activities.reduce((sum, act) => sum + act.cost, 0), 0);

  return (
    <div style={{ padding: '4rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '3.5rem', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)' }}>{trip.name}</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>{trip.description}</p>
      </div>

      {/* TABS */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '3rem' }}>
        <button onClick={() => setActiveTab('itinerary')} className={`btn ${activeTab === 'itinerary' ? 'btn-primary' : 'btn-outline'}`}><Map size={18} /> Itinerary</button>
        <button onClick={() => setActiveTab('budget')} className={`btn ${activeTab === 'budget' ? 'btn-primary' : 'btn-outline'}`}><DollarSign size={18} /> Budget</button>
        <button onClick={() => setActiveTab('checklist')} className={`btn ${activeTab === 'checklist' ? 'btn-primary' : 'btn-outline'}`}><ListTodo size={18} /> Packing List</button>
        <button onClick={() => setActiveTab('notes')} className={`btn ${activeTab === 'notes' ? 'btn-primary' : 'btn-outline'}`}><FileText size={18} /> Journal</button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'itinerary' && (
          <motion.div key="itinerary" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '800px', margin: '0 auto' }}>
              {trip.stops.map((stop) => (
                <div key={stop.id} className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin color="var(--color-primary)" /> {stop.city}</h2>
                    <span style={{ color: 'var(--text-muted)' }}>{new Date(stop.startDate).toLocaleDateString()} - {new Date(stop.endDate).toLocaleDateString()}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                    {stop.activities.map(act => (
                      <div key={act.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(0,0,0,0.02)', borderRadius: 'var(--radius-md)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <Activity size={18} color="var(--color-secondary)" />
                          <span style={{ fontWeight: 500 }}>{act.name}</span>
                          <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.5rem', background: 'var(--color-primary)', color: 'white', borderRadius: '1rem' }}>{act.type}</span>
                        </div>
                        <div style={{ fontWeight: 600 }}><DollarSign size={16} style={{ display: 'inline', verticalAlign: 'middle' }} />{act.cost}</div>
                      </div>
                    ))}
                  </div>
                  {activeStopId === stop.id ? (
                    <form onSubmit={(e) => handleAddActivity(e, stop.id)} style={{ display: 'flex', gap: '1rem' }}>
                      <input type="text" placeholder="Activity Name" value={newActivityName} onChange={e => setNewActivityName(e.target.value)} required style={{ flex: 1, padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }} />
                      <input type="number" placeholder="Cost" value={newActivityCost} onChange={e => setNewActivityCost(e.target.value)} required style={{ width: '100px', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }} />
                      <select value={newActivityType} onChange={e => setNewActivityType(e.target.value)} style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                        <option>Sightseeing</option><option>Food</option><option>Transport</option><option>Accommodation</option>
                      </select>
                      <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>Save</button>
                      <button type="button" onClick={() => setActiveStopId(null)} className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>Cancel</button>
                    </form>
                  ) : (
                    <button onClick={() => setActiveStopId(stop.id)} className="btn btn-outline" style={{ width: '100%', borderStyle: 'dashed' }}><Plus size={18} /> Add Activity</button>
                  )}
                </div>
              ))}
              {showStopForm ? (
                <form onSubmit={handleAddStop} className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
                  <h3 style={{ marginBottom: '1rem' }}>Add New Destination</h3>
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                    <input type="text" placeholder="City" value={newCity} onChange={e => setNewCity(e.target.value)} required style={{ flex: 2, padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }} />
                    <input type="date" value={newCityStart} onChange={e => setNewCityStart(e.target.value)} required style={{ flex: 1, padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }} />
                    <input type="date" value={newCityEnd} onChange={e => setNewCityEnd(e.target.value)} required style={{ flex: 1, padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }} />
                  </div>
                  <button type="submit" className="btn btn-primary">Save City</button>
                  <button type="button" onClick={() => setShowStopForm(false)} className="btn btn-outline" style={{ marginLeft: '1rem' }}>Cancel</button>
                </form>
              ) : (
                <button onClick={() => setShowStopForm(true)} className="btn btn-primary" style={{ padding: '1.5rem', fontSize: '1.1rem' }}><Plus size={24} /> Add Destination</button>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'budget' && (
          <motion.div key="budget" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div className="glass" style={{ padding: '3rem', borderRadius: 'var(--radius-lg)', textAlign: 'center', marginBottom: '2rem' }}>
              <h2 style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>Estimated Total Trip Cost</h2>
              <h1 style={{ fontSize: '4rem', color: 'var(--color-primary)' }}>${totalCost}</h1>
            </div>
            {/* Visual Budget Breakdown */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {trip.stops.map(stop => {
                const stopTotal = stop.activities.reduce((sum, act) => sum + act.cost, 0);
                return (
                  <div key={stop.id} className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
                    <h3 style={{ marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                      <span>{stop.city}</span> <span>${stopTotal}</span>
                    </h3>
                    <div style={{ width: '100%', height: '8px', background: 'var(--border-light)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${(stopTotal / totalCost) * 100}%`, height: '100%', background: 'var(--gradient-brand)' }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {activeTab === 'checklist' && (
          <motion.div key="checklist" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}><CheckSquare color="var(--color-primary)" /> Packing Checklist</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                {trip.checklists?.map(item => (
                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: item.isPacked ? '#f0fdf4' : 'rgba(0,0,0,0.02)', borderRadius: 'var(--radius-md)', border: `1px solid ${item.isPacked ? '#bbf7d0' : 'var(--border-light)'}` }}>
                    <input type="checkbox" checked={item.isPacked} onChange={() => toggleChecklist(item.id, item.isPacked)} style={{ width: '20px', height: '20px', cursor: 'pointer' }} />
                    <span style={{ fontSize: '1.1rem', textDecoration: item.isPacked ? 'line-through' : 'none', color: item.isPacked ? 'var(--text-muted)' : 'var(--text-main)' }}>{item.item}</span>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddChecklist} style={{ display: 'flex', gap: '1rem' }}>
                <input type="text" placeholder="Add new item to pack..." value={newItemName} onChange={e => setNewItemName(e.target.value)} required style={{ flex: 1, padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }} />
                <button type="submit" className="btn btn-primary" style={{ padding: '0 2rem' }}>Add</button>
              </form>
            </div>
          </motion.div>
        )}

        {activeTab === 'notes' && (
          <motion.div key="notes" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}><FileText color="var(--color-primary)" /> Trip Journal & Notes</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem' }}>
                {trip.notes?.map(note => (
                  <div key={note.id} style={{ padding: '1.5rem', background: '#fffbeb', borderRadius: 'var(--radius-md)', borderLeft: '4px solid #f59e0b', boxShadow: 'var(--shadow-sm)' }}>
                    <p style={{ fontSize: '1.1rem', whiteSpace: 'pre-wrap' }}>{note.content}</p>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginTop: '1rem' }}>{new Date(note.date).toLocaleString()}</span>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddNote} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <textarea placeholder="Write a note, save a booking link, or journal your thoughts..." value={newNoteContent} onChange={e => setNewNoteContent(e.target.value)} required style={{ width: '100%', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)', minHeight: '150px', resize: 'vertical' }} />
                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end', padding: '0.75rem 2rem' }}>Save Note</button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
