// Stubbed Redis client for compliance with "no readies" / no Redis constraint
// This completely disables caching and avoids attempting any TCP connection attempts.

export const cache = {
  getIsReady: () => false,

  get: async (_key: string): Promise<string | null> => {
    return null;
  },

  setEx: async (_key: string, _seconds: number, _value: string): Promise<boolean> => {
    return false;
  },

  del: async (_key: string): Promise<boolean> => {
    return false;
  },

  delPattern: async (_pattern: string): Promise<boolean> => {
    return false;
  }
};
