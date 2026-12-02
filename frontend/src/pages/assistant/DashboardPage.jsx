import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useDashboardStats } from '../../hooks/useDashboardStats';
import { conversationService } from '../../services/conversationService';
import EmailList from '../../components/email/EmailList';
import Skeleton from '../../components/ui/Skeleton';
import toast from 'react-hot-toast';

const FILTER_TABS = [
  { key: 'action_required', label: 'Needs action' },
  { key: 'ASSISTANT_TO_REPLY', label: 'You' },
  { key: 'CLIENT_TO_REPLY', label: 'Client' },
  { key: 'unread', label: 'Unread' },
  { key: 'all', label: 'All' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const { stats, isLoading: statsLoading } = useDashboardStats();
  const navigate = useNavigate();

  const [recentConversations, setRecentConversations] = useState([]);
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('action_required');

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0] || 'Assistant';

  const fetchRecent = async () => {
    try {
      setConversationsLoading(true);
      const res = await conversationService.getConversations({ limit: 20, sort: 'newest' });
      const list =
        res?.data?.conversations ||
        res?.conversations ||
        (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
      setRecentConversations(list);
    } catch (err) {
      console.error(err);
    } finally {
      setConversationsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecent();
  }, []);

  const handleToggleStar = async (id, isImportant) => {
    try {
      await conversationService.updateConversation(id, { isImportant });
      setRecentConversations((prev) =>
        prev.map((c) => (c._id === id ? { ...c, isImportant } : c))
      );
      toast.success(isImportant ? 'Starred' : 'Unstarred');
    } catch {
      toast.error('Failed to update email');
    }
  };

  const handleToggleArchive = async (id) => {
    try {
      await conversationService.updateConversation(id, { isArchived: true });
      setRecentConversations((prev) => prev.filter((c) => c._id !== id));
      toast.success('Conversation archived');
    } catch {
      toast.error('Failed to archive email');
    }
  };

  const handleToggleRead = async (id, isRead) => {
    try {
      await conversationService.updateConversation(id, { isRead });
      setRecentConversations((prev) =>
        prev.map((c) => (c._id === id ? { ...c, isRead } : c))
      );
    } catch {
      toast.error('Failed to update read status');
    }
  };

  const needsReviewItem = useMemo(
    () => recentConversations.find((c) => c.aiClassification === 'NEEDS_REVIEW'),
    [recentConversations]
  );

  const filteredConversations = useMemo(() => {
    if (activeFilter === 'all') return recentConversations.slice(0, 10);
    if (activeFilter === 'unread') return recentConversations.filter((c) => !c.isRead);
    if (activeFilter === 'action_required') {
      return recentConversations.filter(
        (c) =>
          c.status === 'action_required' ||
          c.aiClassification === 'ASSISTANT_TO_REPLY' ||
          c.aiClassification === 'NEEDS_REVIEW'
      );
    }
    return recentConversations.filter((c) => c.aiClassification === activeFilter);
  }, [recentConversations, activeFilter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Greeting */}
      <div>
        <h1 className="bento-greeting-title">
          {greeting}, {firstName}
        </h1>
        <p className="bento-greeting-sub">
          {statsLoading
            ? 'Syncing your workspace...'
            : `Client has ${stats?.clientToReply || 0} waiting • ${stats?.total || 0} total threads.`}
        </p>
      </div>

      {/* Asymmetric Bento Cards */}
      <div className="bento-grid">
        {/* Left Wide Card */}
        <div
          className="bento-card"
          onClick={() => navigate('/assistant/category/NEEDS_REVIEW')}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-h)', margin: 0 }}>
                Needs your call
              </h2>
              <p style={{ fontSize: '13.5px', color: 'var(--text-m)', marginTop: '6px', marginBottom: 0 }}>
                {statsLoading ? (
                  <Skeleton width={200} height={16} />
                ) : (stats?.needsReview || 0) > 0 && needsReviewItem ? (
                  <>
                    <strong style={{ color: 'var(--text-h)' }}>{stats.needsReview}</strong>{' '}
                    {stats.needsReview === 1 ? 'thread' : 'threads'} flagged for AI review — e.g.{' '}
                    <span style={{ color: 'var(--text-b)' }}>{needsReviewItem.subject}</span>
                  </>
                ) : (
                  'Nothing needs your call right now.'
                )}
              </p>
            </div>
            <span className="bento-arrow-btn" aria-hidden="true">
              <ArrowUpRight size={16} />
            </span>
          </div>

          <div style={{ marginTop: '24px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: '12px',
                fontWeight: 600,
                padding: '4px 10px',
                borderRadius: '9999px',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--text-b)',
              }}
            >
              {stats?.unread || 0} Unread
            </span>
            <span
              style={{
                fontSize: '12px',
                fontWeight: 600,
                padding: '4px 10px',
                borderRadius: '9999px',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--text-b)',
              }}
            >
              {stats?.actionRequired || 0} Action Required
            </span>
            <span
              style={{
                fontSize: '12px',
                fontWeight: 600,
                padding: '4px 10px',
                borderRadius: '9999px',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--text-b)',
              }}
            >
              {stats?.upcomingMeetings || 0} Meetings
            </span>
          </div>
        </div>

        {/* Right Stacked Cards */}
        <div className="bento-right-stack">
          <div
            className="bento-card"
            onClick={() => navigate('/assistant/category/ASSISTANT_TO_REPLY')}
          >
            <p className="bento-card-label">You reply</p>
            <div className="bento-card-number">
              {statsLoading ? <Skeleton width={48} height={40} /> : stats?.assistantToReply || 0}
            </div>
          </div>

          <div
            className="bento-card"
            onClick={() => navigate('/assistant/category/CLIENT_TO_REPLY')}
          >
            <p className="bento-card-label">Waiting on Client</p>
            <div className="bento-card-number">
              {statsLoading ? <Skeleton width={48} height={40} /> : stats?.clientToReply || 0}
            </div>
          </div>
        </div>
      </div>

      {/* Filter Strip Bar */}
      <div className="bento-filter-bar">
        <div className="bento-filter-tabs">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`bento-filter-tab ${activeFilter === tab.key ? 'active' : ''}`}
              onClick={() => setActiveFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => navigate('/assistant/inbox')}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-b)',
            fontSize: '13px',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            cursor: 'pointer',
          }}
        >
          <span>Full Inbox</span>
          <ArrowRight size={14} />
        </button>
      </div>

      {/* Filtered Conversations List */}
      <EmailList
        conversations={filteredConversations}
        isLoading={conversationsLoading}
        onToggleStar={handleToggleStar}
        onToggleArchive={handleToggleArchive}
        onToggleRead={handleToggleRead}
      />
    </div>
  );
}
