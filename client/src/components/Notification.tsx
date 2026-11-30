import './Notification.css';
import type { NotificationState } from '@/commons/types';

interface NotificationProps {
  notification: NotificationState;
}

function Notification({ notification }: NotificationProps) {
  const { show, message, x, y } = notification;

  const style = {
    left: `${x + 20}px`, // Position slightly to the right of the cursor
    top: `${y}px`,      // Position at the same vertical level as the cursor
  };

  return (
    <div className={`notification ${show ? 'show' : ''}`} style={style}>
      {message}
    </div>
  );
}

export default Notification;
