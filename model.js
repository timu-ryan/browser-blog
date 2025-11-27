import { BLOG_CONFIG } from "./config.js";

class BlogStore {
  constructor(storageKey) {
    this.storageKey = storageKey;
    this.posts = this.load();
    this.currentId = null;
    this.formMode = "create";
  }

  load() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.warn("Не удалось загрузить данные блога", error);
      return [];
    }
  }

  persist() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.posts));
  }

  getPosts() {
    return [...this.posts];
  }

  findPost(id) {
    return this.posts.find((post) => post.id === id) ?? null;
  }

  getCurrent() {
    return this.currentId ? this.findPost(this.currentId) : null;
  }

  setCurrent(id) {
    this.currentId = id;
  }

  clearCurrent() {
    this.currentId = null;
  }

  getFormMode() {
    return this.formMode;
  }

  setFormMode(mode) {
    this.formMode = mode;
  }


  createPost({ title, content }) {
    const post = this.buildPost({ title, content });
    this.posts = [...this.posts, post];
    this.currentId = post.id;
    this.persist();
    return post;
  }

  updatePost(id, updates) {
    const existing = this.findPost(id);
    if (!existing) return null;

    const updated = {
      ...existing,
      ...updates,
      title: updates.title.trim(),
      content: updates.content.trim(),
      updatedAt: new Date().toISOString(),
    };

    this.posts = this.posts.map((post) =>
      post.id === updated.id ? updated : post
    );
    this.currentId = updated.id;
    this.persist();
    return updated;
  }

  deletePost(id) {
    const existing = this.findPost(id);
    if (!existing) return false;

    this.posts = this.posts.filter((post) => post.id !== id);
    if (this.currentId === id) {
      this.currentId = null;
    }
    this.persist();
    return true;
  }
  

  buildPost({ title, content }) {
    const now = new Date().toISOString();
    return {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36),
      title: title.trim(),
      content: content.trim(),
      createdAt: now,
      updatedAt: now,
    };
  }
}

export const blogStore = new BlogStore(BLOG_CONFIG.storageKey);
export { BlogStore };
