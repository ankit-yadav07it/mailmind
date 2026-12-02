import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, UserCheck, Sparkles, Calendar, MessageSquare } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { clientService } from '../../services/clientService';
import { formatEmailDate } from '../../utils/formatters';
import Skeleton from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import toast from 'react-hot-toast';

export default function ClientDashboard() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [queueFilter, setQueueFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});

  const navigate = useNavigate();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0] || 'Client';

  const fetchAttentionList = async () => {
    try {
      setIsLoading(true);
      const res = await clientService.getAttention();
      const list = res?.data?.conversations || res?.data || (Array.isArray(res) ? res : []);
      const priorityWeights = { HIGH: 3, MEDIUM: 2, LOW: 1 };
      const sorted = [...list].sort(
        (a, b) => (priorityWeights[b.priority] || 2) - (priorityWeights[a.priority] || 2)
      );
      setConversations(sorted);
      if (sorted.length > 0) {
        setSelectedId((prev) => (sorted.some((c) => c._id === prev) ? prev : sorted[0]._id));
      } else {
        setSelectedId(null);
      }
    } catch {
      toast.error('Failed to load attention items');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAttentionList();
  }, []);

  const filteredQueue = useMemo(() => {
    if (queueFilter === 'high') return conversations.filter((c) => c.priority === 'HIGH');
    if (queueFilter === 'important') return conversations.filter((c) => c.isImportant);
    return conversations;
  }, [conversations, queueFilter]);

  const selectedItem = useMemo(() => {
    return (
      filteredQueue.find((c) => c._id === selectedId) ||
      filteredQueue[0] ||
      null
    );
  }, [filteredQueue, selectedId]);

  const handleMarkHandled = async (id) => {
    try {
      setActionLoading((prev) => ({ ...prev, [id]: 'handled' }));
      await clientService.markHandled(id);
      const next = conversations.filter((c) => c._id !== id);
      setConversations(next);
      setSelectedId(next[0]?._id || null);
      toast.success('Conversation marked as handled');
    } catch {
      toast.error('Failed to mark conversation handled');
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: null }));
    }
  };

  const handleTakeOver = async (id) => {
    try {
      setActionLoading((prev) => ({ ...prev, [id]: 'takeover' }));
      await clientService.takeOver(id);
      const next = conversations.filter((c) => c._id !== id);
      setConversations(next);
      setSelectedId(next[0]?._id || null);
      toast.success('Delegated to your personal assistant');
    } catch {
      toast.error('Failed to reassign to assistant');
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: null }));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Greeting */}
      <div>
        <h1 className="bento-greeting-title">
          {greeting}, {firstName}
        </h1>
        <p className="bento-greeting-sub">
          {isLoading
            ? 'Loading your executive attention queue...'
            : `${conversations.length} ${conversations.length === 1 ? 'email needs' : 'emails need'} your personal decision.`}
        </p>
      </div>

      {isLoading ? (
        <div className="client-portal-grid">
          <div className="client-col-card">
            <Skeleton height={80} />
            <Skeleton height={80} />
          </div>
          <div className="client-col-card">
            <Skeleton height={180} />
          </div>
          <div className="client-col-card">
            <Skeleton height={160} />
          </div>
        </div>
      ) : conversations.length === 0 ? (
        <div className="client-col-card" style={{ padding: '48px' }}>
          <EmptyState
            icon="🎉"
            title="You're all caught up!"
            description="Nothing requires your attention right now. Your assistant is handling ongoing communications."
          />
        </div>
      ) : (
        <div className="client-portal-grid">
          {/* Left Column: Your Queue */}
          <div className="client-col-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-h)', margin: 0 }}>
                Your queue
              </h2>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-m)' }}>
                {filteredQueue.length}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {[
                { key: 'all', label: 'All' },
                { key: 'high', label: 'Needs you' },
                { key: 'important', label: 'Important' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setQueueFilter(tab.key)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: '9999px',
                    border: '1px solid var(--border)',
                    background: queueFilter === tab.key ? 'var(--glass-active-bg)' : 'var(--surface)',
                    color: queueFilter === tab.key ? 'var(--glass-active-text)' : 'var(--text-b)',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '520px', overflowY: 'auto' }}>
              {filteredQueue.map((item) => {
                const senderName =
                  item.participants?.[0]?.name || item.participants?.[0]?.email || 'Counterparty';
                const isSelected = selectedItem?._id === item._id;

                return (
                  <div
                    key={item._id}
                    className={`client-queue-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedId(item._id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-h)' }}>
                        {senderName}
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--text-m)' }}>
                        {formatEmailDate(item.lastMessageAt)}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 600,
                        color: 'var(--text-h)',
                        marginBottom: '4px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.subject}
                    </div>
                    <div
                      style={{
                        fontSize: '12px',
                        color: 'var(--text-m)',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        marginBottom: '8px',
                      }}
                    >
                      {item.aiAnalysis?.summary || item.snippet || 'Requires your attention.'}
                    </div>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          background: 'var(--accent-lt)',
                          color: 'var(--accent)',
                        }}
                      >
                        Needs you
                      </span>
                      {item.priority === 'HIGH' && (
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 600,
                            padding: '2px 8px',
                            borderRadius: '9999px',
                            background: 'var(--danger-lt)',
                            color: 'var(--danger)',
                          }}
                        >
                          Important
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Center Column: Selected Thread Detail & Actions */}
          {selectedItem && (
            <div className="client-col-card" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      padding: '3px 10px',
                      borderRadius: '9999px',
                      background: 'var(--accent-lt)',
                      color: 'var(--accent)',
                      marginBottom: '10px',
                    }}
                  >
                    Needs you
                  </span>
                  <h2 style={{ fontSize: '21px', fontWeight: 700, color: 'var(--text-h)', margin: '0 0 6px', lineHeight: 1.25 }}>
                    {selectedItem.subject}
                  </h2>
                  <p style={{ fontSize: '13px', color: 'var(--text-m)', margin: 0 }}>
                    {selectedItem.participants?.map((p) => p.name || p.email).join(', ') || 'Participant'}
                  </p>
                </div>

                <div className="client-why-box">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '11px',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      color: 'var(--text-m)',
                      marginBottom: '8px',
                    }}
                  >
                    <Sparkles size={13} color="var(--accent)" />
                    <span>Why you</span>
                  </div>
                  <p style={{ fontSize: '14px', color: 'var(--text-h)', margin: 0, lineHeight: 1.55 }}>
                    {selectedItem.aiAnalysis?.reason ||
                      'Requires your personal approval, sign-off, or executive decision.'}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="client-action-primary"
                    disabled={!!actionLoading[selectedItem._id]}
                    onClick={() => handleMarkHandled(selectedItem._id)}
                  >
                    <CheckCircle2 size={16} />
                    <span>
                      {actionLoading[selectedItem._id] === 'handled' ? 'Saving...' : "I'll handle it"}
                    </span>
                  </button>

                  <button
                    type="button"
                    className="client-action-secondary"
                    disabled={!!actionLoading[selectedItem._id]}
                    onClick={() => handleTakeOver(selectedItem._id)}
                  >
                    <UserCheck size={16} />
                    <span>
                      {actionLoading[selectedItem._id] === 'takeover'
                        ? 'Delegating...'
                        : 'Assistant take over'}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  className="client-action-secondary"
                  style={{ flex: 'none', width: '100%' }}
                  onClick={() => navigate(`/client/conversations/${selectedItem._id}`)}
                >
                  <MessageSquare size={15} />
                  <span>Open full thread &amp; reply</span>
                </button>
              </div>
            </div>
          )}

          {/* Right Column: At a Glance */}
          {selectedItem && (
            <div className="client-col-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  letterSpacing: '0.07em',
                  textTransform: 'uppercase',
                  color: 'var(--text-h)',
                }}
              >
                <Sparkles size={14} color="var(--accent)" />
                <span>At a glance</span>
              </div>

              <div>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.05em',
                    color: 'var(--text-m)',
                    marginBottom: '6px',
                  }}
                >
                  SUMMARY
                </div>
                <p style={{ fontSize: '13.5px', color: 'var(--text-b)', lineHeight: 1.55, margin: 0 }}>
                  {selectedItem.aiAnalysis?.summary ||
                    selectedItem.snippet ||
                    'No AI summary available for this conversation.'}
                </p>
              </div>

              <div>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.05em',
                    color: 'var(--text-m)',
                    marginBottom: '8px',
                  }}
                >
                  DATES
                </div>
                <div className="client-why-box" style={{ padding: '12px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <Calendar size={14} color="var(--accent)" />
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-h)' }}>
                      {selectedItem.aiAnalysis?.detectedEvent?.title || 'Latest Activity'}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-m)' }}>
                    {selectedItem.aiAnalysis?.detectedEvent?.date ||
                      formatEmailDate(selectedItem.lastMessageAt)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
