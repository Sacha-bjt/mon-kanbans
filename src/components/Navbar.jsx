// src/components/Navbar.jsx
import { Link, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function Navbar({ session }) {
  const location = useLocation(); // URL courante ex: '/dashboard'

  async function handleLogout() {
    await supabase.auth.signOut();
    // App.jsx détecte session=null → redirige /login automatiquement
  }

  // Fonction utilitaire : renvoie le style du lien selon s'il est actif
  function linkStyle(path) {
    const isActive = location.pathname === path;
    return {
      padding: '0.5rem 1rem',
      borderRadius: '6px',
      textDecoration: 'none',
      fontWeight: isActive ? 700 : 400,
      background: isActive ? 'rgba(255,255,255,0.2)' : 'transparent',
      color: 'white',
    };
  }

  return (
    <nav style={{
      background: '#1A8C82',
      padding: '0 2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: '56px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
    }}>
      
      {/* Partie gauche : Titre et Liens de navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <h2 style={{ color: 'white', margin: 0, marginRight: '1rem', fontSize: '1.2rem' }}>KanbanRT</h2>
        <Link to="/dashboard" style={linkStyle('/dashboard')}>Dashboard</Link>
        <Link to="/profile" style={linkStyle('/profile')}>Mon Profil</Link>
      </div>

      {/* Partie droite : Email et bouton Déconnexion */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <span style={{ color: 'white' }}>{session?.user?.email}</span>
        <button 
          onClick={handleLogout} 
          style={{
            background: 'white', 
            color: '#1A8C82', 
            border: 'none', 
            padding: '0.4rem 1rem', 
            borderRadius: '6px', 
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Déconnexion
        </button>
      </div>

    </nav>
  );
}