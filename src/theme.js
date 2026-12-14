{
  let theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  try {
    const saved = localStorage.getItem("portfolio-theme");
    if (saved === "light" || saved === "dark") theme = saved;
  } catch (error) {
    console.warn("Using system theme; preferences unavailable.", error);
  }
  document.documentElement.dataset.theme = theme;
}
