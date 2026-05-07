export function createDefaultDb() {
  return {
    counters: { user: 1, profile: 1, category: 1, content: 1 },
    users: [],
    profiles: [],
    categories: [],
    contents: [],
    favorites: [],
    history: [],
    session: { userId: null, activeProfileId: null, rememberMe: false }
  };
}
