export default function StatusBar({ isConnected, lastEvent, strokeCount }) {
  const dotColor = isConnected ? '#4ade80' : '#f87171'
  const statusText = isConnected ? 'Connected' : 'Disconnected'
  const lastAction = lastEvent ? lastEvent.type : '—'

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      background: 'rgba(0, 0, 0, 0.65)',
      color: 'white',
      padding: '8px 14px',
      borderRadius: '10px',
      fontSize: '13px',
      fontFamily: 'monospace',
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
      minWidth: '200px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <div style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: dotColor
        }}></div>
        {statusText}
      </div>
      <div style={{ color: '#facc15' }}>
        Last action: {lastAction}
      </div>
      <div style={{ color: '#94a3b8' }}>
        Strokes: {strokeCount}
      </div>
    </div>
  )
}