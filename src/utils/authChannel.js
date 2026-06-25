export const authChannel =
  typeof window !== 'undefined' ? new BroadcastChannel('easyfin-auth') : null;
