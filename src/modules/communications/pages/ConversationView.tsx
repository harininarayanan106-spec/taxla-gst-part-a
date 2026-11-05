import { useParams } from 'react-router-dom';
import { InboxPage } from './InboxPage';

export function ConversationView() {
  const { conversationId } = useParams();
  return <InboxPage key={conversationId} />;
}
