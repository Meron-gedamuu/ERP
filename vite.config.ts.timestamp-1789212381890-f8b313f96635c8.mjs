// vite.config.ts
import { defineConfig } from "file:///D:/4loop/for-loop-stock/node_modules/vite/dist/node/index.js";
import react from "file:///D:/4loop/for-loop-stock/node_modules/@vitejs/plugin-react/dist/index.mjs";
function isAllowedPrintImageHost(hostname) {
  const host = hostname.toLowerCase();
  return host === "s3.amazonaws.com" || /^s3[.-][a-z0-9-]+\.amazonaws\.com$/.test(host) || /\.s3\.amazonaws\.com$/.test(host) || /\.s3[.-][a-z0-9-]+\.amazonaws\.com$/.test(host);
}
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
    if (!["http:", "https:"].includes(parsed.protocol) || !isAllowedPrintImageHost(parsed.hostname)) {
      res.statusCode = 403;
      res.end("Host not allowed");
      return;
    }
    const upstream = await fetch(parsed.href, {
      method: req.method === "HEAD" ? "HEAD" : "GET",
      redirect: "follow"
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJEOlxcXFw0bG9vcFxcXFxmb3ItbG9vcC1zdG9ja1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRDpcXFxcNGxvb3BcXFxcZm9yLWxvb3Atc3RvY2tcXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0Q6LzRsb29wL2Zvci1sb29wLXN0b2NrL3ZpdGUuY29uZmlnLnRzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnLCB0eXBlIFBsdWdpbiwgdHlwZSBQcmV2aWV3U2VydmVyLCB0eXBlIFZpdGVEZXZTZXJ2ZXIgfSBmcm9tICd2aXRlJ1xyXG5pbXBvcnQgcmVhY3QgZnJvbSAnQHZpdGVqcy9wbHVnaW4tcmVhY3QnXHJcbmltcG9ydCB0eXBlIHsgSW5jb21pbmdNZXNzYWdlLCBTZXJ2ZXJSZXNwb25zZSB9IGZyb20gJ25vZGU6aHR0cCdcclxuXHJcbmZ1bmN0aW9uIGlzQWxsb3dlZFByaW50SW1hZ2VIb3N0KGhvc3RuYW1lOiBzdHJpbmcpIHtcclxuICBjb25zdCBob3N0ID0gaG9zdG5hbWUudG9Mb3dlckNhc2UoKVxyXG4gIHJldHVybiAoXHJcbiAgICBob3N0ID09PSAnczMuYW1hem9uYXdzLmNvbSdcclxuICAgIHx8IC9eczNbLi1dW2EtejAtOS1dK1xcLmFtYXpvbmF3c1xcLmNvbSQvLnRlc3QoaG9zdClcclxuICAgIHx8IC9cXC5zM1xcLmFtYXpvbmF3c1xcLmNvbSQvLnRlc3QoaG9zdClcclxuICAgIHx8IC9cXC5zM1suLV1bYS16MC05LV0rXFwuYW1hem9uYXdzXFwuY29tJC8udGVzdChob3N0KVxyXG4gIClcclxufVxyXG5cclxuYXN5bmMgZnVuY3Rpb24gaGFuZGxlUHJpbnRJbWFnZVByb3h5KHJlcTogSW5jb21pbmdNZXNzYWdlLCByZXM6IFNlcnZlclJlc3BvbnNlKSB7XHJcbiAgaWYgKHJlcS5tZXRob2QgJiYgcmVxLm1ldGhvZCAhPT0gJ0dFVCcgJiYgcmVxLm1ldGhvZCAhPT0gJ0hFQUQnKSB7XHJcbiAgICByZXMuc3RhdHVzQ29kZSA9IDQwNVxyXG4gICAgcmVzLmVuZCgnTWV0aG9kIG5vdCBhbGxvd2VkJylcclxuICAgIHJldHVyblxyXG4gIH1cclxuXHJcbiAgdHJ5IHtcclxuICAgIGNvbnN0IHJlcXVlc3RVcmwgPSBuZXcgVVJMKHJlcS51cmwgfHwgJycsICdodHRwOi8vbG9jYWxob3N0JylcclxuICAgIGNvbnN0IHRhcmdldCA9IHJlcXVlc3RVcmwuc2VhcmNoUGFyYW1zLmdldCgndXJsJylcclxuICAgIGlmICghdGFyZ2V0KSB7XHJcbiAgICAgIHJlcy5zdGF0dXNDb2RlID0gNDAwXHJcbiAgICAgIHJlcy5lbmQoJ01pc3NpbmcgdXJsJylcclxuICAgICAgcmV0dXJuXHJcbiAgICB9XHJcblxyXG4gICAgY29uc3QgcGFyc2VkID0gbmV3IFVSTCh0YXJnZXQpXHJcbiAgICBpZiAoIVsnaHR0cDonLCAnaHR0cHM6J10uaW5jbHVkZXMocGFyc2VkLnByb3RvY29sKSB8fCAhaXNBbGxvd2VkUHJpbnRJbWFnZUhvc3QocGFyc2VkLmhvc3RuYW1lKSkge1xyXG4gICAgICByZXMuc3RhdHVzQ29kZSA9IDQwM1xyXG4gICAgICByZXMuZW5kKCdIb3N0IG5vdCBhbGxvd2VkJylcclxuICAgICAgcmV0dXJuXHJcbiAgICB9XHJcblxyXG4gICAgY29uc3QgdXBzdHJlYW0gPSBhd2FpdCBmZXRjaChwYXJzZWQuaHJlZiwge1xyXG4gICAgICBtZXRob2Q6IHJlcS5tZXRob2QgPT09ICdIRUFEJyA/ICdIRUFEJyA6ICdHRVQnLFxyXG4gICAgICByZWRpcmVjdDogJ2ZvbGxvdycsXHJcbiAgICB9KVxyXG4gICAgaWYgKCF1cHN0cmVhbS5vaykge1xyXG4gICAgICByZXMuc3RhdHVzQ29kZSA9IHVwc3RyZWFtLnN0YXR1c1xyXG4gICAgICByZXMuZW5kKGBVcHN0cmVhbSAke3Vwc3RyZWFtLnN0YXR1c31gKVxyXG4gICAgICByZXR1cm5cclxuICAgIH1cclxuXHJcbiAgICBjb25zdCBjb250ZW50VHlwZSA9IHVwc3RyZWFtLmhlYWRlcnMuZ2V0KCdjb250ZW50LXR5cGUnKSB8fCAnYXBwbGljYXRpb24vb2N0ZXQtc3RyZWFtJ1xyXG4gICAgcmVzLnN0YXR1c0NvZGUgPSAyMDBcclxuICAgIHJlcy5zZXRIZWFkZXIoJ0NvbnRlbnQtVHlwZScsIGNvbnRlbnRUeXBlKVxyXG4gICAgcmVzLnNldEhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwcml2YXRlLCBtYXgtYWdlPTMwMCcpXHJcbiAgICBpZiAocmVxLm1ldGhvZCA9PT0gJ0hFQUQnKSB7XHJcbiAgICAgIHJlcy5lbmQoKVxyXG4gICAgICByZXR1cm5cclxuICAgIH1cclxuXHJcbiAgICByZXMuZW5kKEJ1ZmZlci5mcm9tKGF3YWl0IHVwc3RyZWFtLmFycmF5QnVmZmVyKCkpKVxyXG4gIH0gY2F0Y2gge1xyXG4gICAgcmVzLnN0YXR1c0NvZGUgPSA1MDJcclxuICAgIHJlcy5lbmQoJ0ZhaWxlZCB0byBsb2FkIGltYWdlJylcclxuICB9XHJcbn1cclxuXHJcbmZ1bmN0aW9uIHByaW50SW1hZ2VQcm94eVBsdWdpbigpOiBQbHVnaW4ge1xyXG4gIGNvbnN0IGF0dGFjaCA9IChzZXJ2ZXI6IFZpdGVEZXZTZXJ2ZXIgfCBQcmV2aWV3U2VydmVyKSA9PiB7XHJcbiAgICBzZXJ2ZXIubWlkZGxld2FyZXMudXNlKChyZXEsIHJlcywgbmV4dCkgPT4ge1xyXG4gICAgICBjb25zdCBwYXRoID0gbmV3IFVSTChyZXEudXJsIHx8ICcnLCAnaHR0cDovL2xvY2FsaG9zdCcpLnBhdGhuYW1lXHJcbiAgICAgIGlmIChwYXRoICE9PSAnL3ByaW50LWltYWdlLXByb3h5Jykge1xyXG4gICAgICAgIG5leHQoKVxyXG4gICAgICAgIHJldHVyblxyXG4gICAgICB9XHJcbiAgICAgIHZvaWQgaGFuZGxlUHJpbnRJbWFnZVByb3h5KHJlcSwgcmVzKVxyXG4gICAgfSlcclxuICB9XHJcblxyXG4gIHJldHVybiB7XHJcbiAgICBuYW1lOiAncHJpbnQtaW1hZ2UtcHJveHknLFxyXG4gICAgY29uZmlndXJlU2VydmVyOiBhdHRhY2gsXHJcbiAgICBjb25maWd1cmVQcmV2aWV3U2VydmVyOiBhdHRhY2gsXHJcbiAgfVxyXG59XHJcblxyXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xyXG4gIHBsdWdpbnM6IFtyZWFjdCgpLCBwcmludEltYWdlUHJveHlQbHVnaW4oKV0sXHJcbiAgc2VydmVyOiB7XHJcbiAgICBwb3J0OiAzMDAxLFxyXG4gICAgaG9zdDogdHJ1ZSxcclxuICB9LFxyXG4gIGJ1aWxkOiB7XHJcbiAgICByb2xsdXBPcHRpb25zOiB7XHJcbiAgICAgIG91dHB1dDoge1xyXG4gICAgICAgIG1hbnVhbENodW5rcyhpZCkge1xyXG4gICAgICAgICAgaWYgKGlkLmluY2x1ZGVzKCdub2RlX21vZHVsZXMnKSkge1xyXG4gICAgICAgICAgICByZXR1cm4gaWQudG9TdHJpbmcoKS5zcGxpdCgnbm9kZV9tb2R1bGVzLycpWzFdLnNwbGl0KCcvJylbMF0udG9TdHJpbmcoKVxyXG4gICAgICAgICAgfVxyXG4gICAgICAgIH0sXHJcbiAgICAgIH0sXHJcbiAgICB9LFxyXG4gIH0sXHJcbn0pXHJcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBNlAsU0FBUyxvQkFBeUU7QUFDL1UsT0FBTyxXQUFXO0FBR2xCLFNBQVMsd0JBQXdCLFVBQWtCO0FBQ2pELFFBQU0sT0FBTyxTQUFTLFlBQVk7QUFDbEMsU0FDRSxTQUFTLHNCQUNOLHFDQUFxQyxLQUFLLElBQUksS0FDOUMsd0JBQXdCLEtBQUssSUFBSSxLQUNqQyxzQ0FBc0MsS0FBSyxJQUFJO0FBRXREO0FBRUEsZUFBZSxzQkFBc0IsS0FBc0IsS0FBcUI7QUFDOUUsTUFBSSxJQUFJLFVBQVUsSUFBSSxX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
