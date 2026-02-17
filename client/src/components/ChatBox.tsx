import { useState, useRef, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2 } from 'lucide-react';

interface ChatBoxProps {
  childId: number;
  childName?: string;
}

export function ChatBox({ childId, childName = 'Child' }: ChatBoxProps) {
  const { user } = useAuth();
  const [messageContent, setMessageContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch messages
  const { data: messages = [], refetch: refetchMessages } = trpc.message.list.useQuery(
    { childId },
    { enabled: !!childId }
  );

  // Send message mutation
  const sendMutation = trpc.message.send.useMutation({
    onSuccess: () => {
      setMessageContent('');
      refetchMessages();
    },
  });

  // Mark as read mutation
  const markAsReadMutation = trpc.message.markAsRead.useMutation();

  // Auto-scroll to bottom when messages change (only within chat container, not entire page)
  useEffect(() => {
    if (scrollRef.current) {
      // Use scrollIntoView with block: 'nearest' to prevent scrolling the entire page
      scrollRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
  }, [messages]);

  // Mark messages as read when component mounts
  useEffect(() => {
    markAsReadMutation.mutate({ childId });
  }, [childId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageContent.trim() || !user) return;

    setIsLoading(true);
    try {
      await sendMutation.mutateAsync({
        childId,
        content: messageContent,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-slate-900 to-slate-800 rounded-lg border border-cyan-500/30">
      {/* Header */}
      <div className="px-4 py-3 border-b border-cyan-500/30 bg-slate-900/50">
        <h3 className="text-lg font-bold text-cyan-400">💬 {childName}</h3>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="text-center text-slate-400 py-8">
              <p>Нет сообщений</p>
              <p className="text-sm">Начните разговор!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isFromParent = msg.senderType === 'parent';
              const isCurrentUser = user?.status === 'parent' ? isFromParent : !isFromParent;

              return (
                <div
                  key={msg.id}
                  className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs px-4 py-2 rounded-lg ${
                      isCurrentUser
                        ? 'bg-cyan-600 text-white rounded-br-none'
                        : 'bg-slate-700 text-slate-100 rounded-bl-none'
                    }`}
                  >
                    <p className="text-sm break-words">{msg.content}</p>
                    <p className="text-xs mt-1 opacity-70">
                      {new Date(msg.createdAt).toLocaleTimeString('ru-RU', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-cyan-500/30 bg-slate-900/50">
        <div className="flex gap-2">
          <Input
            value={messageContent}
            onChange={(e) => setMessageContent(e.target.value)}
            placeholder="Напишите сообщение..."
            disabled={isLoading || sendMutation.isPending}
            className="bg-slate-800 border-cyan-500/30 text-white placeholder-slate-400"
          />
          <Button
            type="submit"
            disabled={isLoading || sendMutation.isPending || !messageContent.trim()}
            className="bg-cyan-600 hover:bg-cyan-700 text-white"
          >
            {isLoading || sendMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              '📤'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
