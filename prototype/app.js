// FIRST ORBIT prototype — tiny interactions only.

// Chip groups: pick one per group.
document.querySelectorAll("[data-chip-group]").forEach(function (group) {
  group.addEventListener("click", function (event) {
    var chip = event.target.closest(".chip");
    if (!chip || !group.contains(chip)) return;
    group.querySelectorAll(".chip").forEach(function (item) {
      item.classList.remove("active");
    });
    chip.classList.add("active");
  });
});

// Rating groups: pick one score per question.
document.querySelectorAll("[data-rating-group]").forEach(function (group) {
  group.addEventListener("click", function (event) {
    var button = event.target.closest(".rating-btn");
    if (!button || !group.contains(button)) return;
    group.querySelectorAll(".rating-btn").forEach(function (item) {
      item.classList.remove("active");
    });
    button.classList.add("active");
  });
});

// Toasts for actions that are not built as separate screens yet.
document.querySelectorAll("[data-toast]").forEach(function (trigger) {
  trigger.addEventListener("click", function (event) {
    event.preventDefault();
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = trigger.getAttribute("data-toast");
    toast.classList.add("show");
    window.clearTimeout(window.__toastTimer);
    window.__toastTimer = window.setTimeout(function () {
      toast.classList.remove("show");
    }, 1800);
  });
});
