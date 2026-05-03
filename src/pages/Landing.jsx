import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Bus, Map, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import './Landing.css';

const Landing = () => {
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        type: "spring", 
        stiffness: 300, 
        damping: 24 
      } 
    },
  };

  return (
    <div className="landing-page">
      {/* Animated Background Elements */}
      <div className="bg-shape shape-1"></div>
      <div className="bg-shape shape-2"></div>
      <div className="bg-shape shape-3"></div>

      <div className="noise-overlay"></div>

      <motion.div 
        className="landing-container"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div className="badge" variants={itemVariants}>
          <span className="live-dot"></span>
          AI Fleet Simulation Mode Active
        </motion.div>

        <motion.h1 className="hero-title" variants={itemVariants}>
          Next-Gen <span className="text-gradient">Transit Intelligence</span>
        </motion.h1>
        
        <motion.p className="hero-subtitle" variants={itemVariants}>
          Experience the future of public transportation. This interactive showcase demonstrates real-time GPS tracking, AI-powered ETAs, and dynamic crowd monitoring.
        </motion.p>

        <motion.div className="features-row" variants={itemVariants}>
          <div className="feature">
            <Zap size={20} className="feature-icon text-yellow" />
            <span>AI ETA Predictions</span>
          </div>
          <div className="feature">
            <ShieldCheck size={20} className="feature-icon text-green" />
            <span>Live Crowd Levels</span>
          </div>
        </motion.div>

        <motion.div className="cards-container" variants={itemVariants}>
          <Link to="/driver" className="portal-card driver-theme">
            <div className="card-bg-gradient"></div>
            <div className="card-content">
              <div className="icon-wrapper">
                <Bus size={32} />
              </div>
              <h2>Driver Portal</h2>
              <p>Broadcast live GPS coordinates securely to the command center.</p>
              <div className="action-row">
                <span className="launch-text">Launch Portal</span>
                <ArrowRight size={20} className="arrow-icon" />
              </div>
            </div>
          </Link>

          <Link to="/passenger" className="portal-card passenger-theme">
            <div className="card-bg-gradient"></div>
            <div className="card-content">
              <div className="icon-wrapper">
                <Map size={32} />
              </div>
              <h2>Passenger Map</h2>
              <p>Track buses live, check ETAs, and monitor crowd density in real-time.</p>
              <div className="action-row">
                <span className="launch-text">Open Map</span>
                <ArrowRight size={20} className="arrow-icon" />
              </div>
            </div>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Landing;
