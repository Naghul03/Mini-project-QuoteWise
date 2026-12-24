import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs';
import { API_CONFIG, getAuthToken } from './apiClient';

class QuoteWiseWebSocketClient {
  private client: Client | null = null;
  private subs = new Map<string, StompSubscription>();
  private pending = new Map<string, (payload: unknown) => void>();

  connect(): void {
    if (API_CONFIG.mode !== 'connected') return;
    const token = getAuthToken();
    if (!token) return;

    if (this.client?.active) return;

    const wsUrl = API_CONFIG.wsUrl.replace(/^http/, 'ws');
    this.client = new Client({
      brokerURL: wsUrl,
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 4000,
      onConnect: () => {
        for (const [topic, handler] of this.pending.entries()) {
          this.subscribeInternal(topic, handler);
        }
      },
    });
    this.client.activate();
  }

  disconnect(): void {
    for (const sub of this.subs.values()) {
      try {
        sub.unsubscribe();
      } catch {
        // ignore
      }
    }
    this.subs.clear();
    this.pending.clear();
    if (this.client) {
      this.client.deactivate();
      this.client = null;
    }
  }

  subscribe(topic: string, handler: (payload: unknown) => void): () => void {
    this.pending.set(topic, handler);
    if (this.client?.connected) {
      this.subscribeInternal(topic, handler);
    } else {
      this.connect();
    }
    return () => {
      this.pending.delete(topic);
      const sub = this.subs.get(topic);
      if (sub) {
        try {
          sub.unsubscribe();
        } catch {
          // ignore
        }
        this.subs.delete(topic);
      }
    };
  }

  private subscribeInternal(topic: string, handler: (payload: unknown) => void): void {
    if (!this.client?.connected || this.subs.has(topic)) return;
    const sub = this.client.subscribe(topic, (msg: IMessage) => {
      try {
        handler(JSON.parse(msg.body));
      } catch {
        // ignore malformed frame
      }
    });
    this.subs.set(topic, sub);
  }
}

export const wsClient = new QuoteWiseWebSocketClient();
