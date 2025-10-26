interface ActivityLogProps {
  activityLog: string[]
}

function ActivityLog(props: ActivityLogProps) {
  return (
    <div>
      <h3>Activity Log</h3>
      <ul className="log">
        {props.activityLog.map((log, i) => <li key={i}>{log}</li>)}
      </ul>
    </div>
  )
}

export default ActivityLog;