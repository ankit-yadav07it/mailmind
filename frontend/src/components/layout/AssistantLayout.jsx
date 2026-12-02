import { Outlet } from 'react-router-dom';
import GlassShell from './GlassShell';

const ASSISTANT_NAV = [
  { label: 'Today', path: '/assistant/dashboard' },
  { label: 'Inbox', path: '/assistant/inbox' },
  { label: 'Replies', path: '/assistant/replies' },
  { label: 'Meetings', path: '/assistant/category/meetings' },
  { label: 'Review', path: '/assistant/category/NEEDS_REVIEW' },
];

export default function AssistantLayout() {
  return (
    <GlassShell navItems={ASSISTANT_NAV} showSettings showSearch>
      <Outlet />
    </GlassShell>
  );
}
