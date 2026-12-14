const retired = /^\/(?:api(?:\/|$)|admin(?:\/|$))/i;
export default {
  fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (retired.test(path)) {
      return new Response('This intake or administrative route is not available on the public site.', {
        status: 410,
        headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
    return env.ASSETS.fetch(request);
  }
};
