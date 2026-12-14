const routes = {
  legacy: '../contingencia/legacy/',
  tcc: '../contingencia/tcc/',
};

const version = new URLSearchParams(window.location.search).get('versao');

if (Object.hasOwn(routes, version)) {
  window.location.replace(new URL(routes[version], window.location.href));
}
