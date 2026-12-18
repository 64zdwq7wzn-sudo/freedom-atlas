export const offline = location.protocol === "file:";
export const navigate = (path: string) => {
  if (offline) location.hash = path;
  else location.assign(path);
};
export const queryString = () =>
  offline ? location.hash.split("?")[1] || "" : location.search;
export const saveQuery = (s: string) => {
  const path = offline ? location.hash.split("?")[0] : location.pathname;
  history.replaceState(null, "", path + (s ? "?" + s : ""));
};
