
class BlogView {
  constructor() {
    
    this.views = {
      list: document.getElementById("list-view"),
      form: document.getElementById("form-view"),
      detail: document.getElementById("detail-view"),
    };

    this.dom = {
      postList: document.getElementById("post-list"),
      form: document.getElementById("post-form"),
      formTitle: document.getElementById("form-title"),
      postId: document.getElementById("post-id"),
      title: document.getElementById("title-input"),
      content: document.getElementById("content-input"),
      detailTitle: document.getElementById("detail-title"),
      detailContent: document.getElementById("detail-content"),
      detailDates: document.getElementById("detail-dates"),
      editCurrent: document.getElementById("edit-current"),
      deleteCurrent: document.getElementById("delete-current"),
      cancelForm: document.getElementById("cancel-form"),
      backToList: document.getElementById("back-to-list"),
      newPost: document.getElementById("new-post"),
    };

    this.templates = {
      post: document.getElementById("post-template"),
    };

    this.dateFormatter = new Intl.DateTimeFormat("ru-RU", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    this.dialog = {
      backdrop: document.getElementById("delete-dialog"),
      message: document.getElementById("delete-dialog-message"),
      confirmBtn: document.getElementById("delete-dialog-confirm"),
      cancelBtn: document.getElementById("delete-dialog-cancel"),
    };
  }

  get elements() {
    return this.dom;
  }

  showList(posts) {
    this.renderList(posts);
    this.showView("list");
  }

  showDetail(post) {
    this.renderDetail(post);
    this.showView("detail");
  }

  showForm(mode, post = null) {
    this.renderForm(mode, post);
    this.showView("form");
    this.dom.title?.focus();
  }

  getFormData() {
    const formData = new FormData(this.dom.form);
    return {
      id: this.dom.postId.value,
      title: formData.get("title")?.toString().trim() ?? "",
      content: formData.get("content")?.toString().trim() ?? "",
    };
  }

  resetForm() {
    this.dom.form.reset();
    this.dom.postId.value = "";
  }

  showView(name) {
    Object.values(this.views).forEach((view) => view.classList.remove("active"));
    this.views[name]?.classList.add("active");
  }

  formatDate(value) {
    return value ? this.dateFormatter.format(new Date(value)) : "—";
  }

  renderList(posts) {
    if (!posts.length) {
      this.dom.postList.innerHTML = `
        <div class="post-card empty">
          ${this.dom.postList.dataset.empty}
        </div>
      `;
      return;
    }

    this.dom.postList.textContent = "";
    const fragment = document.createDocumentFragment();
    const templateContent = this.templates.post?.content?.firstElementChild;

    const ordered = [...posts].sort(
      (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
    );

    ordered.forEach((post) => {
      if (!templateContent) return;
      const article = templateContent.cloneNode(true);
      article.querySelector(".post-title").textContent = post.title;
      article.querySelector(
        '[data-field="created"]'
      ).textContent = `Создан: ${this.formatDate(post.createdAt)}`;
      article.querySelector(
        '[data-field="updated"]'
      ).textContent = `Изменён: ${this.formatDate(post.updatedAt)}`;
      article.querySelectorAll("button[data-action]").forEach((button) => {
        button.dataset.id = post.id;
      });
      fragment.appendChild(article);
    });

    this.dom.postList.appendChild(fragment);
  }

  renderDetail(post) {
    this.dom.detailTitle.textContent = post.title;
    this.dom.detailContent.textContent = post.content;
    this.dom.detailDates.innerHTML = `
      <span>Создан: ${this.formatDate(post.createdAt)}</span>
      <span>Изменён: ${this.formatDate(post.updatedAt)}</span>
    `;
  }

  renderForm(mode, post = null) {
    this.dom.formTitle.textContent =
      mode === "edit" ? "Редактирование поста" : "Новая запись";
    this.dom.postId.value = post?.id ?? "";
    this.dom.title.value = post?.title ?? "";
    this.dom.content.value = post?.content ?? "";
  }

  confirmDeletion(post) {
    const { backdrop, message, confirmBtn, cancelBtn } = this.dialog;
    if (!backdrop || !message || !confirmBtn || !cancelBtn) {
      return Promise.resolve(
        window.confirm(`Удалить пост «${post?.title ?? ""}»?`)
      );
    }

    message.textContent = `Вы уверены, что хотите удалить пост «${post.title}»?`;
    backdrop.hidden = false;
    confirmBtn.focus();

    return new Promise((resolve) => {
      const cleanup = () => {
        backdrop.hidden = true;
        confirmBtn.removeEventListener("click", onConfirm);
        cancelBtn.removeEventListener("click", onCancel);
        backdrop.removeEventListener("click", onBackdrop);
        document.removeEventListener("keydown", onKeydown);
      };

      const onConfirm = () => {
        cleanup();
        resolve(true);
      };

      const onCancel = () => {
        cleanup();
        resolve(false);
      };

      const onBackdrop = (event) => {
        if (event.target === backdrop) {
          onCancel();
        }
      };

      const onKeydown = (event) => {
        if (event.key === "Escape") {
          onCancel();
        }
      };

      confirmBtn.addEventListener("click", onConfirm, { once: true });
      cancelBtn.addEventListener("click", onCancel, { once: true });
      backdrop.addEventListener("click", onBackdrop);
      document.addEventListener("keydown", onKeydown);
    });
  }
}

export const blogView = new BlogView();
export { BlogView };
