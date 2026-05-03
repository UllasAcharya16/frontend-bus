import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Map as MapIcon, Users, Clock, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import toast from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';
import './Passenger.css';

// Custom MapUpdater component to handle map movement
const MapUpdater = ({ locations, isFirstLoad, setIsFirstLoad }) => {
  const map = useMap();

  useEffect(() => {
    if (isFirstLoad && locations && Object.keys(locations).length > 0) {
      const firstBusId = Object.keys(locations)[0];
      const { latitude, longitude } = locations[firstBusId];
      map.flyTo([latitude, longitude], 13, { duration: 1.5 });
      setIsFirstLoad(false);
    }
  }, [locations, isFirstLoad, map, setIsFirstLoad]);

  return null;
};

// Custom Bus Icon
const busIcon = L.divIcon({
  className: 'bus-icon-marker',
  html: '🚌',
  iconSize: [36, 36],
  iconAnchor: [18, 18]
});

const INITIAL_MOCK_BUSES = {
  "Express-7A": { latitude: 13.3400, longitude: 74.7400, ETA_minutes: 42, crowd_level: "High (58 pax)", is_delayed: false, current_stop: "Udupi", stops_away: 6 },
  "City-101": { latitude: 13.2900, longitude: 74.7700, ETA_minutes: 18, crowd_level: "Medium (32 pax)", is_delayed: true, current_stop: "Katpadi", stops_away: 4 },
  "Rapid-X": { latitude: 13.2500, longitude: 74.8000, ETA_minutes: 5, crowd_level: "Low (12 pax)", is_delayed: false, current_stop: "Shankarpura", stops_away: 1 }
};

const Passenger = () => {
  const [buses, setBuses] = useState(INITIAL_MOCK_BUSES);
  const [status, setStatus] = useState("Connecting to fleet...");
  const [isConnected, setIsConnected] = useState(false);
  const [destination, setDestination] = useState("belman");
  const [isFirstLoad, setIsFirstLoad] = useState(true);

  const destinations = [
    { value: 'udupi', label: 'Udupi' },
    { value: 'katpadi', label: 'Katpadi' },
    { value: 'shankarpura', label: 'Shankarpura' },
    { value: 'smvitm', label: 'SMVITM' },
    { value: 'bantakal', label: 'Bantakal' },
    { value: 'panjimar', label: 'Panjimar' },
    { value: 'belman', label: 'Belman' }
  ];

  // Simulation Logic
  useEffect(() => {
    // Fake connection delay
    const connectTimer = setTimeout(() => {
      setIsConnected(true);
      setStatus(`AI System Active • Syncing Live`);
      toast.success('Successfully connected to fleet satellite network.');
    }, 1500);

    // Random motion interval
    const moveInterval = setInterval(() => {
      setBuses(prev => {
        const nextBuses = { ...prev };
        Object.keys(nextBuses).forEach(busId => {
          const b = nextBuses[busId];
          // Move randomly towards destination roughly
          b.latitude += (Math.random() - 0.3) * 0.001;
          b.longitude += (Math.random() - 0.2) * 0.001;
          
          // Randomly change ETA
          if (Math.random() > 0.7) {
            b.ETA_minutes = Math.max(0, b.ETA_minutes - 1);
          }

          // Random crowd fluctuations
          if (Math.random() > 0.9) {
            let pax = parseInt(b.crowd_level.match(/\d+/)[0]);
            pax += Math.floor(Math.random() * 5) - 2;
            pax = Math.max(0, pax);
            let lvl = "Low";
            if (pax > 20) lvl = "Medium";
            if (pax > 50) lvl = "High";
            b.crowd_level = `${lvl} (${pax} pax)`;
            
            if (lvl === "High" && Math.random() > 0.5) {
              toast(`Crowd surge detected on ${busId}`, { icon: '🧍‍♂️' });
            }
          }
          
          // Random delay simulated
          if (!b.is_delayed && Math.random() > 0.95) {
            b.is_delayed = true;
            toast.error(`${busId} is experiencing unexpected traffic delay.`);
          } else if (b.is_delayed && Math.random() > 0.8) {
            b.is_delayed = false;
            toast.success(`${busId} has cleared the traffic.`);
          }
        });
        return nextBuses;
      });
    }, 3000);

    return () => {
      clearTimeout(connectTimer);
      clearInterval(moveInterval);
    };
  }, []);

  const renderBusCards = () => {
    return Object.keys(buses).map(busId => {
      const p = buses[busId];
      
      let cClass = 'c-low';
      if (p.crowd_level.includes('Medium')) cClass = 'c-med';
      if (p.crowd_level.includes('High')) cClass = 'c-high';

      const destLabel = destinations.find(d => d.value === destination)?.label || destination;

      let isArrived = p.ETA_minutes === 0 || p.stops_away === 0;

      return (
        <motion.div 
          className="bus-card" 
          key={busId}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.4 }}
          whileHover={{ scale: 1.02 }}
        >
          <div className="bus-header">
            <div>
              <div className="bus-id">{busId}</div>
              <div className="bus-loc">Last seen: {p.current_stop}</div>
            </div>
            {p.is_delayed && <span className="delay-badge"><AlertTriangle size={12} style={{marginRight: '4px'}}/> DELAYED</span>}
          </div>
          
          <div className="metrics-grid">
            <div className="metric">
              <div className="metric-label"><Clock size={12} style={{verticalAlign: 'middle', marginRight: '4px'}}/> ETA to {destLabel}</div>
              {isArrived ? (
                <div className="metric-value arrived-val">Arrived/Passed</div>
              ) : (
                <div className="metric-value eta-val">{p.ETA_minutes} <span style={{fontSize: '0.8rem'}}>mins</span></div>
              )}
            </div>
            <div className="metric">
              <div className="metric-label"><Users size={12} style={{verticalAlign: 'middle', marginRight: '4px'}}/> Crowd Level</div>
              <div className={`metric-value crowd-indicator ${cClass}`}>
                <div className={`c-dot ${cClass}`}></div>
                {p.crowd_level.split(' ')[0]}
                <span style={{fontSize: '0.8rem', marginLeft: '4px', color: '#94a3b8'}}>{p.crowd_level.split(' ')[1]} {p.crowd_level.split(' ')[2]}</span>
              </div>
            </div>
          </div>
        </motion.div>
      );
    });
  };

  return (
    <div className="passenger-page">
      <Link to="/" className="back-link passenger-back">
        <ArrowLeft size={20} /> Home
      </Link>
      
      <motion.div 
        className="sidebar"
        initial={{ x: -400 }}
        animate={{ x: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
      >
        <div className="sidebar-header">
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapIcon size={24} className="text-green" /> 
            Live Fleet Tracker
          </h1>
          <p className="status">
            <span className="pulse-dot" style={{ display: isConnected ? 'block' : 'none' }}></span>
            <span>{status}</span>
          </p>

          <div className="dest-row">
            <select 
              value={destination} 
              onChange={(e) => setDestination(e.target.value)} 
              className="dest-dropdown"
            >
              {destinations.map(d => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="bus-list">
          <AnimatePresence>
            {renderBusCards()}
          </AnimatePresence>
        </div>
      </motion.div>

      <div id="map-container">
        <MapContainer 
          center={[13.2700, 74.7900]} 
          zoom={12} 
          style={{ height: '100vh', width: '100vw' }}
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            subdomains="abcd"
            maxZoom={19}
          />
          <MapUpdater locations={buses} isFirstLoad={isFirstLoad} setIsFirstLoad={setIsFirstLoad} />
          
          {Object.keys(buses).map(busId => (
            <Marker 
              key={busId} 
              position={[buses[busId].latitude, buses[busId].longitude]} 
              icon={busIcon}
            >
              <Popup>{busId}</Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

export default Passenger;
