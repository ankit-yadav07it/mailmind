import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import {
  Mail,
  MailCheck,
  Star,
  AlertCircle,
  Reply,
  User,
  Calendar,
  Bell,
  Sparkles,
  ArrowRight,
  Clock,
  FileText,
  Settings,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useDashboardStats } from '../../hooks/useDashboardStats';
import { conversationService } from '../../services/conversationService';
import { notificationService } from '../../services/notificationService';
import StatsCard from '../../components/dashboard/StatsCard';
import EmailList from '../../components/email/EmailList';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import toast from 'react-hot-toast';
import './DashboardPage.css';

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'ASSISTANT_TO_REPLY', label: 'Asst. to Reply' },
  { key: 'CLIENT_TO_REPLY', label: 'Client to Reply' },
  { key: 'unread', label: 'Unread' },
  { key: 'action_required', label: 'Action Required' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const { stats, isLoading: statsLoading } = useDashboardStats();
  const navigate = useNavigate();

  const [recentConversations, setRecentConversations] = useState([]);
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [upcomingMeetings, setUpcomingMeetings] = useState([]);
  const [meetingsLoading, setMeetingsLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [notifLoading, setNotifLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const currentDate = format(new Date(), 'EEEE, MMMM d, yyyy');

  const fetchRecent = async () => {
    try {
      setConversationsLoading(true);
      const res = await conversationService.getConversations({ limit: 15, sort: 'newest' });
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

  const fetchMeetings = async () => {
    try {
      setMeetingsLoading(true);
      const res = await conversationService.getConversations({ category: 'meetings', limit: 3 });
      const list =
        res?.data?.conversations ||
        res?.conversations ||
        (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
      setUpcomingMeetings(list);
    } catch (err) {
      console.error(err);
    } finally {
      setMeetingsLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      setNotifLoading(true);
      const res = await notificationService.getNotifications();
      const list = res?.data?.notifications || res?.data || (Array.isArray(res) ? res : []);
      setNotifications(list.slice(0, 5));
    } catch (err) {
      console.error(err);
    } finally {
      setNotifLoading(false);
    }
  };

  useEffect(() => {
    fetchRecent();
    fetchMeetings();
    fetchNotifications();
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

  const filteredConversations = useMemo(() => {
    if (activeFilter === 'all') return recentConversations.slice(0, 10);
    if (activeFilter === 'unread') return recentConversations.filter((c) => !c.isRead);
    if (activeFilter === 'action_required') {
      return recentConversations.filter(
        (c) => c.status === 'action_required' || c.aiClassification === 'ASSISTANT_TO_REPLY'
      );
    }
    return recentConversations.filter((c) => c.aiClassification === activeFilter);
  }, [recentConversations, activeFilter]);

  const triageBuckets = useMemo(() => {
    const asst = stats?.assistantToReply || 0;
    const client = stats?.clientToReply || 0;
    const noReply = stats?.noReplyNeeded || 0;
    const review = stats?.needsReview || 0;
    const sum = Math.max(asst + client + noReply + review, 1);

    return [
      {
        key: 'ASSISTANT_TO_REPLY',
        label: 'Assistant to Reply',
        count: asst,
        pct: Math.round((asst / sum) * 100),
        color: '#6366F1',
        path: '/assistant/category/ASSISTANT_TO_REPLY',
      },
      {
        key: 'CLIENT_TO_REPLY',
        label: 'Client to Reply',
        count: client,
        pct: Math.round((client / sum) * 100),
        color: '#F59E0B',
        path: '/assistant/category/CLIENT_TO_REPLY',
      },
      {
        key: 'NO_REPLY_NEEDED',
        label: 'No Reply Needed',
        count: noReply,
        pct: Math.round((noReply / sum) * 100),
        color: '#10B981',
        path: '/assistant/category/NO_REPLY_NEEDED',
      },
      {
        key: 'NEEDS_REVIEW',
        label: 'Needs Review',
        count: review,
        pct: Math.round((review / sum) * 100),
        color: '#F43F5E',
        path: '/assistant/category/NEEDS_REVIEW',
      },
    ];
  }, [stats]);

  return (
    <div className="dash-root">
      {/* Executive Command Hero Banner */}
      <div className="dash-hero">
        <div>
          <div className="dash-status-pill">
            <span className="dash-status-dot" />
            <span>AI Copilot Active • {currentDate}</span>
          </div>
          <h1 className="dash-hero-title">
            {greeting}, {user?.name || 'Assistant'}
          </h1>
          <p className="dash-hero-briefing">
            {statsLoading ? (
              'Synchronizing your executive inbox metrics...'
            ) : (
              <>
                You have <strong>{stats?.assistantToReply || 0}</strong> threads ready for your reply,{' '}
                <strong>{stats?.clientToReply || 0}</strong> escalated to the client, and{' '}
                <strong>{stats?.needsReview || 0}</strong> flagged for AI review.
              </>
            )}
          </p>
        </div>

        <div className="dash-hero-actions">
          <button
            type="button"
            className="dash-btn-glass"
            onClick={() => navigate('/assistant/category/NEEDS_REVIEW')}
          >
            <Sparkles size={15} />
            <span>Review AI Queue</span>
            {(stats?.needsReview || 0) > 0 && (
              <span className="dash-badge-count">{stats.needsReview}</span>
            )}
          </button>
          <button
            type="button"
            className="dash-btn-aurora"
            onClick={() => navigate('/assistant/inbox')}
          >
            <Mail size={15} />
            <span>Open Inbox</span>
          </button>
        </div>
      </div>

      {/* 6 StatsCards responsive grid */}
      <div className="dash-stats-grid">
        <StatsCard
          label="Total Emails"
          value={stats?.total || 0}
          icon={<Mail size={18} />}
          color="#4F7CFF"
          loading={statsLoading}
          onClick={() => navigate('/assistant/inbox')}
        />
        <StatsCard
          label="Unread"
          value={stats?.unread || 0}
          icon={<MailCheck size={18} />}
          color="#06B6D4"
          loading={statsLoading}
          onClick={() => navigate('/assistant/inbox?filter=unread')}
        />
        <StatsCard
          label="Important"
          value={stats?.important || 0}
          icon={<Star size={18} />}
          color="#F59E0B"
          loading={statsLoading}
          onClick={() => navigate('/assistant/category/important')}
        />
        <StatsCard
          label="Action Required"
          value={stats?.actionRequired || 0}
          icon={<AlertCircle size={18} />}
          color="#EF4444"
          loading={statsLoading}
          onClick={() => navigate('/assistant/category/action_required')}
        />
        <StatsCard
          label="Asst. to Reply"
          value={stats?.assistantToReply || 0}
          icon={<Reply size={18} />}
          color="#6366F1"
          loading={statsLoading}
          onClick={() => navigate('/assistant/category/ASSISTANT_TO_REPLY')}
        />
        <StatsCard
          label="Client to Reply"
          value={stats?.clientToReply || 0}
          icon={<User size={18} />}
          color="#D946EF"
          loading={statsLoading}
          onClick={() => navigate('/assistant/category/CLIENT_TO_REPLY')}
        />
      </div>

      {/* AI Triage Distribution Bar */}
      <div className="dash-triage-card">
        <div className="dash-triage-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={16} color="var(--accent)" />
            <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-h)' }}>
              AI Responsibility Triage Breakdown
            </span>
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-m)' }}>
            Click any bucket to filter &amp; act
          </span>
        </div>

        <div className="dash-triage-bar">
          {triageBuckets.map((bucket) =>
            bucket.count > 0 ? (
              <div
                key={bucket.key}
                className="dash-triage-segment"
                onClick={() => navigate(bucket.path)}
                title={`${bucket.label}: ${bucket.count} (${bucket.pct}%)`}
                style={{
                  width: `${Math.max(bucket.pct, 4)}%`,
                  backgroundColor: bucket.color,
                }}
              />
            ) : null
          )}
        </div>

        <div className="dash-triage-legend">
          {triageBuckets.map((bucket) => (
            <button
              key={bucket.key}
              type="button"
              className="dash-legend-pill"
              onClick={() => navigate(bucket.path)}
            >
              <span className="dash-legend-dot" style={{ backgroundColor: bucket.color }} />
              <span>{bucket.label}</span>
              <strong style={{ color: 'var(--text-h)' }}>{bucket.count}</strong>
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-column content layout */}
      <div className="dash-main-grid">
        <div>
          <div className="dash-section-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--text-h)', margin: 0 }}>
                Recent Conversations
              </h2>
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: 600,
                  color: 'var(--accent)',
                  background: 'var(--accent-lt)',
                  padding: '2px 8px',
                  borderRadius: '9999px',
                }}
              >
                {filteredConversations.length} shown
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              icon={<ArrowRight size={14} />}
              onClick={() => navigate('/assistant/inbox')}
            >
              View all in Inbox
            </Button>
          </div>

          <div className="dash-filter-tabs">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`dash-filter-tab ${activeFilter === tab.key ? 'active' : ''}`}
                onClick={() => setActiveFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <EmailList
            conversations={filteredConversations}
            isLoading={conversationsLoading}
            onToggleStar={handleToggleStar}
            onToggleArchive={handleToggleArchive}
            onToggleRead={handleToggleRead}
          />
        </div>

        {/* Right column: Upcoming Meetings, Alerts & Quick Shortcuts */}
        <div className="dash-side-col">
          {/* Upcoming Meetings */}
          <div className="dash-panel">
            <div className="dash-panel-header">
              <h3 className="dash-panel-title">
                <Calendar size={17} color="var(--accent)" />
                <span>Upcoming Meetings</span>
              </h3>
              <span
                style={{
                  fontSize: '11px',
                  backgroundColor: 'var(--accent-lt)',
                  color: 'var(--accent)',
                  padding: '2px 8px',
                  borderRadius: '100px',
                  fontWeight: 600,
                }}
              >
                AI Detected
              </span>
            </div>

            {meetingsLoading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <Skeleton height={44} />
                <Skeleton height={44} />
              </div>
            ) : upcomingMeetings.length === 0 ? (
              <p style={{ fontSize: '13px', color: 'var(--text-m)', margin: 0 }}>
                No upcoming meetings detected in current threads.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {upcomingMeetings.map((conv) => (
                  <div
                    key={conv._id}
                    className="dash-meeting-item"
                    onClick={() => navigate(`/assistant/conversations/${conv._id}`)}
                  >
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-h)' }}>
                      {conv.subject}
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-m)', marginTop: '3px', display: 'flex', justifyContent: 'space-between' }}>
                      <span>With: {conv.participants?.[0]?.name || 'Participant'}</span>
                      <span style={{ color: 'var(--accent)', fontWeight: 600 }}>Open →</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity & Alerts */}
          <div className="dash-panel">
            <div className="dash-panel-header">
              <h3 className="dash-panel-title">
                <Bell size={17} color="var(--warning)" />
                <span>Recent Activity &amp; Alerts</span>
              </h3>
            </div>

            {notifLoading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <Skeleton height={32} />
                <Skeleton height={32} />
              </div>
            ) : notifications.length === 0 ? (
              <p style={{ fontSize: '13px', color: 'var(--text-m)', margin: 0 }}>
                No recent notifications.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {notifications.map((n, i) => (
                  <div
                    key={n._id || i}
                    className={`dash-alert-item ${!n.isRead ? 'unread' : ''}`}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: !n.isRead ? 'var(--accent)' : '#CBD5E1',
                        marginTop: 6,
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <div style={{ fontSize: '12.5px', fontWeight: !n.isRead ? 600 : 400, color: 'var(--text-h)' }}>
                        {n.title || n.message || 'Notification'}
                      </div>
                      {n.body && (
                        <div style={{ fontSize: '11.5px', color: 'var(--text-m)', marginTop: '2px' }}>
                          {n.body}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Workspace Shortcuts */}
          <div className="dash-panel">
            <div className="dash-panel-header">
              <h3 className="dash-panel-title">
                <CheckCircle2 size={17} color="#10B981" />
                <span>Quick Shortcuts</span>
              </h3>
            </div>
            <div className="dash-shortcut-grid">
              <button
                type="button"
                className="dash-shortcut-btn"
                onClick={() => navigate('/assistant/replies')}
              >
                <FileText size={15} />
                <span>Reply Drafts</span>
              </button>
              <button
                type="button"
                className="dash-shortcut-btn"
                onClick={() => navigate('/assistant/category/waiting')}
              >
                <Clock size={15} />
                <span>Waiting ({stats?.waitingForResponse || 0})</span>
              </button>
              <button
                type="button"
                className="dash-shortcut-btn"
                onClick={() => navigate('/assistant/category/NO_REPLY_NEEDED')}
              >
                <CheckCircle2 size={15} />
                <span>No Reply</span>
              </button>
              <button
                type="button"
                className="dash-shortcut-btn"
                onClick={() => navigate('/assistant/settings')}
              >
                <Settings size={15} />
                <span>Settings</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
