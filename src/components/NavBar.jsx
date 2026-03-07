import { Link } from 'react-router-dom';

function NavBar() {
  return (
    <nav style={{
      backgroundColor: '#333',
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
      gap: '1.25rem',
      padding: '0.5rem 1.25rem',
    }}
    >
      <Link to="/" style={{ color: '#fff', textDecoration: 'none', fontSize: '0.875rem' }}>
        Home
      </Link>
      <Link to="/planner" style={{ color: '#fff', textDecoration: 'none', fontSize: '0.875rem' }}>
        My Planner
      </Link>
      <Link to="/stylist" style={{ color: '#fff', textDecoration: 'none', fontSize: '0.875rem' }}>
        Personal Stylist
      </Link>
      <span style={{ color: '#fff', fontSize: '0.875rem', cursor: 'pointer' }}>
        Sign Out
      </span>
    </nav>
  );
}

export default NavBar;
