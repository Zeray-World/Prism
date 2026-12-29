// Served at the browser origin with only the normal browser collector.
// Only the embedding desktop page can start this one-shot collection.
if (parent !== window) {
  const hostOrigin = new URL('__OTHER_ORIGIN__').origin;
  const receive = async (event) => {
    if (event.source !== parent || event.origin !== hostOrigin || event.data?.task !== 'compare') return;
    window.removeEventListener('message', receive);
    const [scan, ip] = await Promise.allSettled([
      collect(),
      event.data.query === true ? lookup() : null,
    ]);
    const groups = scan.status === 'fulfilled' ? scan.value : [];
    const locale = groups.find((g) => g.id === 'locale')?.items || [];
    const fields = {};
    for (const i of locale) if (i.state === 'r') fields[i.label] = i.value;
    // Return only regional observations, never fingerprints, permission data or the IP itself.
    parent.postMessage(
      {
        task: 'observations',
        fields,
        count: groups.reduce((a, g) => a + g.items.length, 0),
        code: ip.value?.location?.country_code || '',
      },
      hostOrigin,
    );
  };
  window.addEventListener('message', receive);
  parent.postMessage({ task: 'ready' }, hostOrigin);
}
