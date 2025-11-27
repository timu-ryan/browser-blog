import { blogStore } from "./model.js";
import { blogView } from "./view.js";

class BlogApp {
  constructor(store, view) {
    this.store = store;
    this.view = view;
  }

  init() {
    this.bindEvents();
    this.showList();
  }

  bindEvents() {
    const {
      form,
      newPost,
      cancelForm,
      backToList,
      editCurrent,
      deleteCurrent,
      postList,
    } = this.view.elements;

    form.addEventListener("submit", (event) => this.handleFormSubmit(event));
    newPost.addEventListener("click", () => this.handleCreateClick());
    cancelForm.addEventListener("click", () => this.handleCancelForm());
    backToList.addEventListener("click", () => this.showList());
    editCurrent.addEventListener("click", () => this.handleEditCurrent());
    deleteCurrent.addEventListener("click", () => this.handleDeleteCurrent());
    postList.addEventListener("click", (event) => this.handleListClick(event));
  }

  handleFormSubmit(event) {
    event.preventDefault();
    const { id, title, content } = this.view.getFormData();

    if (!title || !content) {
      alert("Пожалуйста, заполните заголовок и текст поста.");
      return;
    }

    const post = id
      ? this.store.updatePost(id, { title, content })
      : this.store.createPost({ title, content });

    if (!post) return;

    this.view.resetForm();
    this.openDetail(post);
  }

  handleCreateClick() {
    this.store.clearCurrent();
    this.store.setFormMode("create");
    this.view.resetForm();
    this.view.showForm("create");
  }

  handleCancelForm() {
    const current = this.store.getCurrent();
    if (current && this.store.getFormMode() === "edit") {
      this.openDetail(current);
      return;
    }
    this.showList();
  }

  handleEditCurrent() {
    const current = this.store.getCurrent();
    if (!current) return;
    this.openFormForEdit(current);
  }

  handleListClick(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const { action, id } = button.dataset;
    const post = id ? this.store.findPost(id) : null;

    if (action === "view" && post) {
      this.openDetail(post);
      return;
    }

    if (action === "edit" && post) {
      this.openFormForEdit(post);
      return;
    }

    if (action === "delete") {
      this.requestDelete(id);
    }
  }

  handleDeleteCurrent() {
    const current = this.store.getCurrent();
    if (!current) return;
    this.requestDelete(current.id);
  }

  async requestDelete(id) {
    if (!id) return;
    const post = this.store.findPost(id);
    if (!post) return;
    const confirmed = await this.view.confirmDeletion(post);
    if (!confirmed) return;

    this.store.deletePost(id);
    this.store.clearCurrent();
    this.view.resetForm();
    this.showList();
  }

  openFormForEdit(post) {
    this.store.setCurrent(post.id);
    this.store.setFormMode("edit");
    this.view.showForm("edit", post);
  }

  openDetail(post) {
    this.store.setCurrent(post.id);
    this.view.showDetail(post);
  }

  showList() {
    this.view.showList(this.store.getPosts());
    this.store.setFormMode("create");
  }
}

export const blogApp = new BlogApp(blogStore, blogView);
export { BlogApp };
