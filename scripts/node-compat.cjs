// Compatibility shim for Node 20 hosts running Expo SDK 58 / Metro 0.88.
// No-op on Node 22+ (used by CI and Vercel).
if (typeof Promise.withResolvers !== 'function') {
  Promise.withResolvers = function withResolvers() {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  };
}
