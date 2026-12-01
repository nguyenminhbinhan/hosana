export default function StageSpinner({ label = 'Đang chuẩn bị ánh sáng sân khấu...' }) {
  return (
    <div
      className="stage-section d-flex align-items-center justify-content-center"
      style={{ minHeight: '60vh' }}
      role="status"
      aria-live="polite"
    >
      <div className="text-center">
        <div
          className="spinner-border mb-3"
          style={{
            width: '2.75rem',
            height: '2.75rem',
            color: '#f7c65e',
            borderWidth: '0.22rem'
          }}
        />
        <div className="font-mono small text-stage-muted">{label}</div>
      </div>
    </div>
  );
}
