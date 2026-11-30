document.querySelectorAll("pre, .note, .card").forEach((block) => {
  if (!block.textContent.replace(/\u00a0/g, " ").trim()) {
    block.remove();
  }
});

document.querySelectorAll("[data-local-time]").forEach((element) => {
  const updatedAt = new Date(element.dateTime);

  if (Number.isNaN(updatedAt.getTime())) return;

  const locale = document.documentElement.lang || undefined;
  element.textContent = new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeStyle: "short",
  }).format(updatedAt);
  element.title = `Ваш часовой пояс: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`;
});
