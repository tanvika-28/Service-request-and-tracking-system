export default function NotificationPanel({ notifications }) {
  return (
    <div>
      {notifications.length === 0 && <p className="muted">No notifications yet</p>}
      {notifications.map((n, i) => (
        <div key={i} className="list-item">
          <span className="chip">📢</span> {n.message || 'New update received'}
          <div className="muted">{new Date().toLocaleTimeString()}</div>
        </div>
      ))}
    </div>
  );
}
