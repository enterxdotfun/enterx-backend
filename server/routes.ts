import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { runSingleScan, startAutonomousLoop, stopAutonomousLoop, getLoopStatus } from "./autonomous-loop";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Get all proposals
  app.get("/api/proposals", async (req, res) => {
    try {
      const proposals = await storage.getProposals();
      res.json(proposals);
    } catch (error) {
      console.error("Error fetching proposals:", error);
      res.status(500).json({ error: "Failed to fetch proposals" });
    }
  });

  // Get single proposal
  app.get("/api/proposals/:id", async (req, res) => {
    try {
      const proposal = await storage.getProposal(req.params.id);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      res.json(proposal);
    } catch (error) {
      console.error("Error fetching proposal:", error);
      res.status(500).json({ error: "Failed to fetch proposal" });
    }
  });

  // Get all deployments
  app.get("/api/deployments", async (req, res) => {
    try {
      const deployments = await storage.getDeployments();
      res.json(deployments);
    } catch (error) {
      console.error("Error fetching deployments:", error);
      res.status(500).json({ error: "Failed to fetch deployments" });
    }
  });

  // Get stats
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      const loopStatus = getLoopStatus();
      res.json({ ...stats, loopStatus });
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Trigger manual scan
  app.post("/api/scan", async (req, res) => {
    try {
      const result = await runSingleScan();
      res.json(result);
    } catch (error) {
      console.error("[Scan] Error during scan:", error);
      res.status(500).json({ error: "Scan failed" });
    }
  });

  // Start autonomous loop
  app.post("/api/loop/start", async (req, res) => {
    try {
      startAutonomousLoop();
      res.json({ message: "Autonomous loop started", status: getLoopStatus() });
    } catch (error) {
      console.error("Error starting loop:", error);
      res.status(500).json({ error: "Failed to start loop" });
    }
  });

  // Stop autonomous loop
  app.post("/api/loop/stop", async (req, res) => {
    try {
      stopAutonomousLoop();
      res.json({ message: "Autonomous loop stopped", status: getLoopStatus() });
    } catch (error) {
      console.error("Error stopping loop:", error);
      res.status(500).json({ error: "Failed to stop loop" });
    }
  });

  // Get loop status
  app.get("/api/loop/status", async (req, res) => {
    res.json(getLoopStatus());
  });

  // Get scan logs
  app.get("/api/scan-logs", async (req, res) => {
    try {
      const logs = await storage.getScanLogs();
      res.json(logs);
    } catch (error) {
      console.error("Error fetching scan logs:", error);
      res.status(500).json({ error: "Failed to fetch scan logs" });
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      loopStatus: getLoopStatus()
    });
  });

  return httpServer;
}
