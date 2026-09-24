// vite.config.ts
import { defineConfig } from "file:///D:/4loop/for-loop-stock/node_modules/vite/dist/node/index.js";
import react from "file:///D:/4loop/for-loop-stock/node_modules/@vitejs/plugin-react/dist/index.mjs";
async function handlePrintImageProxy(req, res) {
  if (req.method && req.method !== "GET" && req.method !== "HEAD") {
    res.statusCode = 405;
    res.end("Method not allowed");
    return;
  }
  try {
    const requestUrl = new URL(req.url || "", "http://localhost");
    const target = requestUrl.searchParams.get("url");
    if (!target) {
      res.statusCode = 400;
      res.end("Missing url");
      return;
    }
    const parsed = new URL(target);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      res.statusCode = 403;
      res.end("Protocol not allowed");
      return;
    }
    const upstream = await fetch(parsed.href, {
      method: req.method === "HEAD" ? "HEAD" : "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(8e3)
    });
    if (!upstream.ok) {
      res.statusCode = upstream.status;
      res.end(`Upstream ${upstream.status}`);
      return;
    }
    const contentType = upstream.headers.get("content-type") || "application/octet-stream";
    res.statusCode = 200;
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "private, max-age=300");
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    res.end(Buffer.from(await upstream.arrayBuffer()));
  } catch {
    res.statusCode = 502;
    res.end("Failed to load image");
  }
}
function printImageProxyPlugin() {
  const attach = (server) => {
    server.middlewares.use((req, res, next) => {
      const path = new URL(req.url || "", "http://localhost").pathname;
      if (path !== "/print-image-proxy") {
        next();
        return;
      }
      void handlePrintImageProxy(req, res);
    });
  };
  return {
    name: "print-image-proxy",
    configureServer: attach,
    configurePreviewServer: attach
  };
}
var vite_config_default = defineConfig({
  plugins: [react(), printImageProxyPlugin()],
  server: {
    port: 3001,
    host: true
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            return id.toString().split("node_modules/")[1].split("/")[0].toString();
          }
        }
      }
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJEOlxcXFw0bG9vcFxcXFxmb3ItbG9vcC1zdG9ja1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRDpcXFxcNGxvb3BcXFxcZm9yLWxvb3Atc3RvY2tcXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0Q6LzRsb29wL2Zvci1sb29wLXN0b2NrL3ZpdGUuY29uZmlnLnRzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnLCB0eXBlIFBsdWdpbiwgdHlwZSBQcmV2aWV3U2VydmVyLCB0eXBlIFZpdGVEZXZTZXJ2ZXIgfSBmcm9tICd2aXRlJ1xyXG5pbXBvcnQgcmVhY3QgZnJvbSAnQHZpdGVqcy9wbHVnaW4tcmVhY3QnXHJcbmltcG9ydCB0eXBlIHsgSW5jb21pbmdNZXNzYWdlLCBTZXJ2ZXJSZXNwb25zZSB9IGZyb20gJ25vZGU6aHR0cCdcclxuXHJcbmFzeW5jIGZ1bmN0aW9uIGhhbmRsZVByaW50SW1hZ2VQcm94eShyZXE6IEluY29taW5nTWVzc2FnZSwgcmVzOiBTZXJ2ZXJSZXNwb25zZSkge1xyXG4gIGlmIChyZXEubWV0aG9kICYmIHJlcS5tZXRob2QgIT09ICdHRVQnICYmIHJlcS5tZXRob2QgIT09ICdIRUFEJykge1xyXG4gICAgcmVzLnN0YXR1c0NvZGUgPSA0MDVcclxuICAgIHJlcy5lbmQoJ01ldGhvZCBub3QgYWxsb3dlZCcpXHJcbiAgICByZXR1cm5cclxuICB9XHJcblxyXG4gIHRyeSB7XHJcbiAgICBjb25zdCByZXF1ZXN0VXJsID0gbmV3IFVSTChyZXEudXJsIHx8ICcnLCAnaHR0cDovL2xvY2FsaG9zdCcpXHJcbiAgICBjb25zdCB0YXJnZXQgPSByZXF1ZXN0VXJsLnNlYXJjaFBhcmFtcy5nZXQoJ3VybCcpXHJcbiAgICBpZiAoIXRhcmdldCkge1xyXG4gICAgICByZXMuc3RhdHVzQ29kZSA9IDQwMFxyXG4gICAgICByZXMuZW5kKCdNaXNzaW5nIHVybCcpXHJcbiAgICAgIHJldHVyblxyXG4gICAgfVxyXG5cclxuICAgIGNvbnN0IHBhcnNlZCA9IG5ldyBVUkwodGFyZ2V0KVxyXG4gICAgaWYgKCFbJ2h0dHA6JywgJ2h0dHBzOiddLmluY2x1ZGVzKHBhcnNlZC5wcm90b2NvbCkpIHtcclxuICAgICAgcmVzLnN0YXR1c0NvZGUgPSA0MDNcclxuICAgICAgcmVzLmVuZCgnUHJvdG9jb2wgbm90IGFsbG93ZWQnKVxyXG4gICAgICByZXR1cm5cclxuICAgIH1cclxuXHJcbiAgICBjb25zdCB1cHN0cmVhbSA9IGF3YWl0IGZldGNoKHBhcnNlZC5ocmVmLCB7XHJcbiAgICAgIG1ldGhvZDogcmVxLm1ldGhvZCA9PT0gJ0hFQUQnID8gJ0hFQUQnIDogJ0dFVCcsXHJcbiAgICAgIHJlZGlyZWN0OiAnZm9sbG93JyxcclxuICAgICAgc2lnbmFsOiBBYm9ydFNpZ25hbC50aW1lb3V0KDgwMDApLFxyXG4gICAgfSlcclxuICAgIGlmICghdXBzdHJlYW0ub2spIHtcclxuICAgICAgcmVzLnN0YXR1c0NvZGUgPSB1cHN0cmVhbS5zdGF0dXNcclxuICAgICAgcmVzLmVuZChgVXBzdHJlYW0gJHt1cHN0cmVhbS5zdGF0dXN9YClcclxuICAgICAgcmV0dXJuXHJcbiAgICB9XHJcblxyXG4gICAgY29uc3QgY29udGVudFR5cGUgPSB1cHN0cmVhbS5oZWFkZXJzLmdldCgnY29udGVudC10eXBlJykgfHwgJ2FwcGxpY2F0aW9uL29jdGV0LXN0cmVhbSdcclxuICAgIHJlcy5zdGF0dXNDb2RlID0gMjAwXHJcbiAgICByZXMuc2V0SGVhZGVyKCdDb250ZW50LVR5cGUnLCBjb250ZW50VHlwZSlcclxuICAgIHJlcy5zZXRIZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAncHJpdmF0ZSwgbWF4LWFnZT0zMDAnKVxyXG4gICAgaWYgKHJlcS5tZXRob2QgPT09ICdIRUFEJykge1xyXG4gICAgICByZXMuZW5kKClcclxuICAgICAgcmV0dXJuXHJcbiAgICB9XHJcblxyXG4gICAgcmVzLmVuZChCdWZmZXIuZnJvbShhd2FpdCB1cHN0cmVhbS5hcnJheUJ1ZmZlcigpKSlcclxuICB9IGNhdGNoIHtcclxuICAgIHJlcy5zdGF0dXNDb2RlID0gNTAyXHJcbiAgICByZXMuZW5kKCdGYWlsZWQgdG8gbG9hZCBpbWFnZScpXHJcbiAgfVxyXG59XHJcblxyXG5mdW5jdGlvbiBwcmludEltYWdlUHJveHlQbHVnaW4oKTogUGx1Z2luIHtcclxuICBjb25zdCBhdHRhY2ggPSAoc2VydmVyOiBWaXRlRGV2U2VydmVyIHwgUHJldmlld1NlcnZlcikgPT4ge1xyXG4gICAgc2VydmVyLm1pZGRsZXdhcmVzLnVzZSgocmVxLCByZXMsIG5leHQpID0+IHtcclxuICAgICAgY29uc3QgcGF0aCA9IG5ldyBVUkwocmVxLnVybCB8fCAnJywgJ2h0dHA6Ly9sb2NhbGhvc3QnKS5wYXRobmFtZVxyXG4gICAgICBpZiAocGF0aCAhPT0gJy9wcmludC1pbWFnZS1wcm94eScpIHtcclxuICAgICAgICBuZXh0KClcclxuICAgICAgICByZXR1cm5cclxuICAgICAgfVxyXG4gICAgICB2b2lkIGhhbmRsZVByaW50SW1hZ2VQcm94eShyZXEsIHJlcylcclxuICAgIH0pXHJcbiAgfVxyXG5cclxuICByZXR1cm4ge1xyXG4gICAgbmFtZTogJ3ByaW50LWltYWdlLXByb3h5JyxcclxuICAgIGNvbmZpZ3VyZVNlcnZlcjogYXR0YWNoLFxyXG4gICAgY29uZmlndXJlUHJldmlld1NlcnZlcjogYXR0YWNoLFxyXG4gIH1cclxufVxyXG5cclxuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKHtcclxuICBwbHVnaW5zOiBbcmVhY3QoKSwgcHJpbnRJbWFnZVByb3h5UGx1Z2luKCldLFxyXG4gIHNlcnZlcjoge1xyXG4gICAgcG9ydDogMzAwMSxcclxuICAgIGhvc3Q6IHRydWUsXHJcbiAgfSxcclxuICBidWlsZDoge1xyXG4gICAgcm9sbHVwT3B0aW9uczoge1xyXG4gICAgICBvdXRwdXQ6IHtcclxuICAgICAgICBtYW51YWxDaHVua3MoaWQpIHtcclxuICAgICAgICAgIGlmIChpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzJykpIHtcclxuICAgICAgICAgICAgcmV0dXJuIGlkLnRvU3RyaW5nKCkuc3BsaXQoJ25vZGVfbW9kdWxlcy8nKVsxXS5zcGxpdCgnLycpWzBdLnRvU3RyaW5nKClcclxuICAgICAgICAgIH1cclxuICAgICAgICB9LFxyXG4gICAgICB9LFxyXG4gICAgfSxcclxuICB9LFxyXG59KVxyXG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQTZQLFNBQVMsb0JBQXlFO0FBQy9VLE9BQU8sV0FBVztBQUdsQixlQUFlLHNCQUFzQixLQUFzQixLQUFxQjtBQUM5RSxNQUFJLElBQUksVUFBVSxJQUFJLFdBQVcsU0FBUyxJQUFJLFdBQVcsUUFBUTtBQUMvRCxRQUFJLGFBQWE7QUFDakIsUUFBSSxJQUFJLG9CQUFvQjtBQUM1QjtBQUFBLEVBQ0Y7QUFFQSxNQUFJO0FBQ0YsVUFBTSxhQUFhLElBQUksSUFBSSxJQUFJLE9BQU8sSUFBSSxrQkFBa0I7QUFDNUQsVUFBTSxTQUFTLFdBQVcsYUFBYSxJQUFJLEtBQUs7QUFDaEQsUUFBSSxDQUFDLFFBQVE7QUFDWCxVQUFJLGFBQWE7QUFDakIsVUFBSSxJQUFJLGFBQWE7QUFDckI7QUFBQSxJQUNGO0FBRUEsVUFBTSxTQUFTLElBQUksSUFBSSxNQUFNO0FBQzdCLFFBQUksQ0FBQyxDQUFDLFNBQVMsUUFBUSxFQUFFLFNBQVMsT0FBTyxRQUFRLEdBQUc7QUFDbEQsVUFBSSxhQUFhO0FBQ2pCLFVBQUksSUFBSSxzQkFBc0I7QUFDOUI7QUFBQSxJQUNGO0FBRUEsVUFBTSxXQUFXLE1BQU0sTUFBTSxPQUFPLE1BQU07QUFBQSxNQUN4QyxRQUFRLElBQUksV0FBVyxTQUFTLFNBQVM7QUFBQSxNQUN6QyxVQUFVO0FBQUEsTUFDVixRQUFRLFlBQVksUUFBUSxHQUFJO0FBQUEsSUFDbEMsQ0FBQztBQUNELFFBQUksQ0FBQyxTQUFTLElBQUk7QUFDaEIsVUFBSSxhQUFhLFNBQVM7QUFDMUIsVUFBSSxJQUFJLFlBQVksU0FBUyxRQUFRO0FBQ3JDO0FBQUEsSUFDRjtBQUVBLFVBQU0sY0FBYyxTQUFTLFFBQVEsSUFBSSxjQUFjLEtBQUs7QUFDNUQsUUFBSSxhQUFhO0FBQ2pCLFFBQUksVUFBVSxnQkFBZ0IsV0FBVztBQUN6QyxRQUFJLFVBQVUsaUJBQWlCLHNCQUFzQjtBQUNyRCxRQUFJLElBQUksV0FBVyxRQUFRO0FBQ3pCLFVBQUksSUFBSTtBQUNSO0FBQUEsSUFDRjtBQUVBLFFBQUksSUFBSSxPQUFPLEtBQUssTUFBTSxTQUFTLFlBQVksQ0FBQyxDQUFDO0FBQUEsRUFDbkQsUUFBRTtBQUNBLFFBQUksYUFBYTtBQUNqQixRQUFJLElBQUksc0JBQXNCO0FBQUEsRUFDaEM7QUFDRjtBQUVBLFNBQVMsd0JBQWdDO0FBQ3ZDLFFBQU0sU0FBUyxDQUFDLFdBQTBDO0FBQ3hELFdBQU8sWUFBWSxJQUFJLENBQUMsS0FBSyxLQUFLLFNBQVM7QUFDekMsWUFBTSxPQUFPLElBQUksSUFBSSxJQUFJLE9BQU8sSUFBSSxrQkFBa0IsRUFBRTtBQUN4RCxVQUFJLFNBQVMsc0JBQXNCO0FBQ2pDLGFBQUs7QUFDTDtBQUFBLE1BQ0Y7QUFDQSxXQUFLLHNCQUFzQixLQUFLLEdBQUc7QUFBQSxJQUNyQyxDQUFDO0FBQUEsRUFDSDtBQUVBLFNBQU87QUFBQSxJQUNMLE1BQU07QUFBQSxJQUNOLGlCQUFpQjtBQUFBLElBQ2pCLHdCQUF3QjtBQUFBLEVBQzFCO0FBQ0Y7QUFFQSxJQUFPLHNCQUFRLGFBQWE7QUFBQSxFQUMxQixTQUFTLENBQUMsTUFBTSxHQUFHLHNCQUFzQixDQUFDO0FBQUEsRUFDMUMsUUFBUTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sTUFBTTtBQUFBLEVBQ1I7QUFBQSxFQUNBLE9BQU87QUFBQSxJQUNMLGVBQWU7QUFBQSxNQUNiLFFBQVE7QUFBQSxRQUNOLGFBQWEsSUFBSTtBQUNmLGNBQUksR0FBRyxTQUFTLGNBQWMsR0FBRztBQUMvQixtQkFBTyxHQUFHLFNBQVMsRUFBRSxNQUFNLGVBQWUsRUFBRSxDQUFDLEVBQUUsTUFBTSxHQUFHLEVBQUUsQ0FBQyxFQUFFLFNBQVM7QUFBQSxVQUN4RTtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFDRixDQUFDOyIsCiAgIm5hbWVzIjogW10KfQo=
