export function Chronicle({ log }) {
  return (
    <div className="card">
      <h3>Chronicle</h3>
      <div className="log">{log.slice().reverse().map((line, i) => <div key={log.length - i}>{line}</div>)}</div>
    </div>
  );
}
