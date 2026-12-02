import { Outlet } from 'react-router-dom';
import GlassShell from './GlassShell';

export default function ClientLayout() {
  return (
    <GlassShell navItems={[]}>
      <Outlet />
    </GlassShell>
  );
}
