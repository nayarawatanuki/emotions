const versions = {
  legacy: 'https://legacy.204-216-158-108.sslip.io/',
  tcc: 'https://tcc.204-216-158-108.sslip.io/',
};
const launcher = new URL(document.currentScript.src);
const probeTimeoutMs = 3500;

async function oracleResponds(versionUrl) {
  try {
    // The public demos are cross-origin. This probe checks connectivity only.
    await fetch(versionUrl, {
      mode: 'no-cors',
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(probeTimeoutMs),
    });
    return true;
  } catch {
    return false;
  }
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
