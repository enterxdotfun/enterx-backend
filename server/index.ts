import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { createServer } from "http";
import { startAutonomousLoop } from "./autonomous-loop";

const app = express();
const httpServer = createServer(app);

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false }));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse).substring(0, 200)}`;
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  await registerRoutes(httpServer, app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // Root endpoint with info
  app.get("/", (req, res) => {
    res.json({
      name: "EnterX",
      description: "Autonomous AI Consensus Memecoin Deployment System",
      rule: "3/4 AI Approval Required for Deployment",
      agents: ["GPT-5", "DeepSeek", "Gemini", "Grok"],
      target: "four.meme",
      endpoints: {
        health: "GET /api/health",
        stats: "GET /api/stats",
        proposals: "GET /api/proposals",
        deployments: "GET /api/deployments",
        scanLogs: "GET /api/scan-logs",
        manualScan: "POST /api/scan",
        startLoop: "POST /api/loop/start",
        stopLoop: "POST /api/loop/stop",
        loopStatus: "GET /api/loop/status",
      }
    });
  });

  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen(
    {
      port,
      host: "0.0.0.0",
      reusePort: true,
    },
    () => {
      log(`serving on port ${port}`);
      
      // Auto-start the autonomous loop
      setTimeout(() => {
        startAutonomousLoop();
      }, 2000);
    },
  );
})();
