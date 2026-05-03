import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Activity, Navigation, SignalHigh, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import './Driver.css';

const Driver = () => {
  const [isTracking, setIsTracking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [logMessage, setLogMessage] = useState('Ready to start.');
  
  // Fake telemetrics
  const [speed, setSpeed] = useState(0);
  const [network, setNetwork] = useState(100);
  const [passengers, setPassengers] = useState(12);

  const watchIdRef = useRef(null);
  const simIntervalRef = useRef(null);

  const startTracking = () => {
    if (!("geolocation" in navigator)) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }

    setLogMessage("Requesting GPS lock via satellite...");
    toast.loading("Acquiring GPS Signal...", { id: 'gps' });

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        setCurrentLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        
        setIsTracking((prev) => {
          if (!prev) {
            toast.success("GPS locked. Broadcasting active.", { id: 'gps' });
            setLogMessage("Secure connection established. Broadcasting telemetry.");
            
            // Start fake telemetry simulation
            simIntervalRef.current = setInterval(() => {
              setSpeed(s => Math.min(80, Math.max(0, s + (Math.random() * 10 - 5))));
              setNetwork(n => Math.min(100, Math.max(40, n + (Math.random() * 20 - 10))));
              if (Math.random() > 0.8) setPassengers(p => Math.max(0, p + (Math.floor(Math.random() * 5) - 2)));
            }, 2000);
            
            return true;
          }
          return prev;
        });
      },
      (error) => {
        toast.error(`Error: ${error.message}`, { id: 'gps' });
        setLogMessage(`Error: ${error.message}`);
        stopTracking();
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const stopTracking = () => {
    if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
    if (simIntervalRef.current !== null) clearInterval(simIntervalRef.current);
    
    watchIdRef.current = null;
    simIntervalRef.current = null;
    setIsTracking(false);
    setCurrentLocation(null);
    setSpeed(0);
    setNetwork(100);
    setLogMessage("Tracking stopped securely.");
    toast("Broadcast Terminated", { icon: '🛑' });
  };

  const toggleTracking = () => {
    if (isTracking) stopTracking();
    else startTracking();
  };

  useEffect(() => {
    return () => stopTracking();
  }, []);

  return (
    <div className="driver-page">
      <div className={`radar-bg ${isTracking ? 'active' : ''}`}>
        <div className="radar-ripple"></div>
        <div className="radar-ripple"></div>
        <div className="radar-ripple"></div>
      </div>
      
      <Link to="/" className="back-link">
        <ArrowLeft size={20} /> Back to Home
      </Link>
      
      <motion.main 
        className="dashboard-container"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
      >
        <h1>Driver Telemetry</h1>
        <p className="subtitle">Securely broadcast your metrics to the AI Network</p>

        <div className={`status-badge ${isTracking ? 'active' : ''}`}>
          {isTracking ? <CheckCircle size={16} /> : <div className="pulse-dot"></div>}
          <span>{isTracking ? "Live Broadcast Active" : "System Offline"}</span>
        </div>

        <div className="telemetry-grid">
          <div className="telemetry-box">
            <Activity size={20} className="t-icon text-blue" />
            <div className="t-value">{speed.toFixed(0)} <span className="t-unit">km/h</span></div>
            <div className="t-label">Speed</div>
          </div>
          <div className="telemetry-box">
            <SignalHigh size={20} className="t-icon text-green" />
            <div className="t-value">{network.toFixed(0)}<span className="t-unit">%</span></div>
            <div className="t-label">Signal</div>
          </div>
        </div>

        <div className="coordinates-card">
          <div className="coord-row">
            <span className="coord-label"><Navigation size={14} style={{marginRight: '6px', verticalAlign: 'middle'}}/>Latitude</span>
            <span className="coord-value">
              {currentLocation ? currentLocation.latitude.toFixed(6) : "--.------"}
            </span>
          </div>
          <div className="coord-row">
            <span className="coord-label"><Navigation size={14} style={{marginRight: '6px', verticalAlign: 'middle', transform: 'rotate(90deg)'}}/>Longitude</span>
            <span className="coord-value">
              {currentLocation ? currentLocation.longitude.toFixed(6) : "--.------"}
            </span>
          </div>
        </div>

        <button 
          className={`btn-track ${isTracking ? 'stop' : ''}`} 
          onClick={toggleTracking}
        >
          {isTracking ? "Deactivate Broadcast" : "Initialize Broadcast"}
        </button>
        
        <p className="log-text">{logMessage}</p>
      </motion.main>
    </div>
  );
};

export default Driver;
