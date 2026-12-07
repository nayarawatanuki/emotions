const versions = {
  legacy: 'https://legacy.204-216-158-108.sslip.io/',
  tcc: 'https://tcc.204-216-158-108.sslip.io/',
};
const launcher = new URL(document.currentScript.src);
const probeTimeoutMs = 3500;

function oracleResponds(versionUrl) {
  return new Promise(resolve => {
    const image = new Image();
    const timer = setTimeout(() => resolve(false), probeTimeoutMs);
    const finish = available => {
      clearTimeout(timer);
      resolve(available);
    };
    image.onload = () => finish(true);
    image.onerror = () => finish(false);
    image.src = new URL('spectrum-ribbon.png?probe=' + Date.now(), versionUrl).href;
  });
}

async function openVersion(version, fromLauncher = false) {
  const live = Object.hasOwn(versions, version) && await oracleResponds(versions[version]);
  const fallback = new URL('contingencia/' + version + '/', launcher);
  const destination = live ? versions[version] : fallback.href;
  if (fromLauncher) window.location.replace(destination);
  else window.location.assign(destination);
}

const target = new URLSearchParams(window.location.search).get('versao');
if (Object.hasOwn(versions, target)) {
  void openVersion(target, true);
} else {
  document.querySelectorAll('[data-version]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      void openVersion(link.dataset.version);
    });
  });
}
