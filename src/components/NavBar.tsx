import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: '대시보드', icon: '🌱' },
  { to: '/map', label: '지도', icon: '🗺' },
  { to: '/beds', label: '이랑', icon: '🪴' },
  { to: '/plant', label: '파종', icon: '✏️' },
];

export default function NavBar() {
  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: '#ffffff',
        borderTop: '1px solid #bbf7d0',
        display: 'flex',
        zIndex: 50,
        boxShadow: '0 -2px 8px rgba(0,0,0,0.06)',
      }}
    >
      {links.map(({ to, label, icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          style={({ isActive }) => ({
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '10px 4px',
            textDecoration: 'none',
            color: isActive ? '#16a34a' : '#6b7280',
            fontWeight: isActive ? 600 : 400,
            fontSize: 12,
            gap: 2,
            minHeight: 56,
          })}
        >
          <span style={{ fontSize: 22 }}>{icon}</span>
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
