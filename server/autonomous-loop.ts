import { storage } from "./storage";
import { generateProposal, runConsensusVoting, checkConsensus, formatConsensusSignature } from "./ai-agents";
import { deployToFourMeme } from "./four-meme";

const SCAN_INTERVAL_MS = 60000; // 1 minute between scans
let isRunning = false;
let scanCount = 0;

export async function runSingleScan(): Promise<{
  success: boolean;
  proposal?: any;
  consensusReached?: boolean;
  deployed?: boolean;
  error?: string;
}> {
  scanCount++;
  console.log(`\n${"═".repeat(60)}`);
  console.log(`[SCAN #${scanCount}] Starting autonomous scan cycle...`);
  console.log(`${"═".repeat(60)}`);
  
  try {
    // Step 1: Generate a proposal using GPT-5
    const proposalData = await generateProposal();
    
    // Step 2: Save proposal to storage
    const proposal = await storage.createProposal(proposalData);
    console.log(`[STORAGE] Proposal saved with ID: ${proposal.id}`);
    
    // Step 3: Run consensus voting with all 4 AIs
    const votes = await runConsensusVoting(proposalData);
    
    // Step 4: Update proposal with votes
    for (const vote of votes) {
      await storage.addVoteToProposal(proposal.id, vote);
    }
    
    // Step 5: Check consensus (3/4 required)
    const consensusReached = checkConsensus(votes);
    
    // Step 6: Format and display signature
    const signature = formatConsensusSignature(votes, proposalData, consensusReached);
    console.log(signature);
    
    // Step 7: Deploy if consensus reached
    if (consensusReached) {
      console.log(`\n[ACTION] 3/4 CONSENSUS REACHED - DEPLOYING TO FOUR.MEME`);
      
      const deployResult = await deployToFourMeme(proposalData);
      
      if (deployResult.success) {
        await storage.updateProposal(proposal.id, {
          status: "deployed",
          deploymentTxHash: deployResult.txHash,
          fourMemeUrl: deployResult.fourMemeUrl,
        });
        
        await storage.createDeployment({
          proposalId: proposal.id,
          tokenName: proposalData.tokenName,
          tokenSymbol: proposalData.tokenSymbol,
          tokenAddress: deployResult.tokenAddress!,
          txHash: deployResult.txHash!,
          fourMemeUrl: deployResult.fourMemeUrl!,
          votes: votes,
        });
        
        console.log(`\n[SUCCESS] Token deployed successfully!`);
        console.log(`[SUCCESS] ${proposalData.tokenName} (${proposalData.tokenSymbol})`);
        console.log(`[SUCCESS] Address: ${deployResult.tokenAddress}`);
        console.log(`[SUCCESS] URL: ${deployResult.fourMemeUrl}`);
        
        return { success: true, proposal, consensusReached: true, deployed: true };
      }
    } else {
      await storage.updateProposal(proposal.id, { status: "rejected" });
      console.log(`\n[REJECTED] Consensus not reached (${votes.filter(v => v.approved).length}/4)`);
      console.log(`[REJECTED] Proposal rejected, waiting for next scan...`);
      
      return { success: true, proposal, consensusReached: false, deployed: false };
    }
    
    // Log scan
    await storage.createScanLog({
      agentType: "gpt",
      source: proposalData.sourceSignal,
      signalFound: true,
      signalDetails: `Generated: ${proposalData.tokenName} (${proposalData.tokenSymbol})`,
    });
    
    return { success: true, proposal, consensusReached, deployed: consensusReached };
    
  } catch (error) {
    console.error(`\n[ERROR] Scan failed:`, error);
    return { success: false, error: error instanceof Error ? error.message : String(error) };
  }
}

export async function startAutonomousLoop() {
  if (isRunning) {
    console.log("[LOOP] Autonomous loop already running");
    return;
  }
  
  isRunning = true;
  
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║   ███████╗███╗   ██╗████████╗███████╗██████╗ ██╗  ██╗        ║
║   ██╔════╝████╗  ██║╚══██╔══╝██╔════╝██╔══██╗╚██╗██╔╝        ║
║   █████╗  ██╔██╗ ██║   ██║   █████╗  ██████╔╝ ╚███╔╝         ║
║   ██╔══╝  ██║╚██╗██║   ██║   ██╔══╝  ██╔══██╗ ██╔██╗         ║
║   ███████╗██║ ╚████║   ██║   ███████╗██║  ██║██╔╝ ██╗        ║
║   ╚══════╝╚═╝  ╚═══╝   ╚═╝   ╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝        ║
║                                                              ║
║   Autonomous AI Consensus Memecoin Deployment System         ║
║   Rule: 3/4 AI Approval Required for Deployment              ║
║                                                              ║
║   AIs: GPT-5 | DeepSeek | Gemini | Grok                      ║
║   Target: four.meme                                          ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
`);
  
  console.log(`[LOOP] Starting autonomous scanning loop...`);
  console.log(`[LOOP] Scan interval: ${SCAN_INTERVAL_MS / 1000} seconds`);
  console.log(`[LOOP] Press Ctrl+C to stop\n`);
  
  // Run first scan immediately
  await runSingleScan();
  
  // Then run on interval
  const interval = setInterval(async () => {
    if (!isRunning) {
      clearInterval(interval);
      return;
    }
    await runSingleScan();
  }, SCAN_INTERVAL_MS);
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log(`\n[LOOP] Shutting down autonomous loop...`);
    isRunning = false;
    clearInterval(interval);
    process.exit(0);
  });
}

export function stopAutonomousLoop() {
  isRunning = false;
  console.log("[LOOP] Autonomous loop stopped");
}

export function getLoopStatus() {
  return {
    isRunning,
    scanCount,
    intervalMs: SCAN_INTERVAL_MS,
  };
}
