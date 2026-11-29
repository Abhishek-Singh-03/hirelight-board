import { chromium } from "playwright-core";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const PORT = 5301;
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const VIDEO_DIR = path.resolve("recordings");

if (!fs.existsSync(VIDEO_DIR)) {
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
}

async function run() {
  console.log(`Starting preview server on port ${PORT}...`);
  const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], {
    shell: true,
    stdio: "pipe",
  });

  server.stdout.on("data", (d) => console.log(`[Vite] ${d.toString().trim()}`));
  server.stderr.on("data", (d) => console.log(`[Vite Err] ${d.toString().trim()}`));

  // Wait for server to respond
  console.log("Waiting for server...");
  let ready = false;
  for (let i = 0; i < 20; i++) {
    try {
      const res = await fetch(`http://localhost:${PORT}`);
      if (res.ok) {
        ready = true;
        break;
      }
    } catch (e) {
      await new Promise((r) => setTimeout(r, 600));
    }
  }

  if (!ready) {
    console.error("Vite server failed to start.");
    server.kill();
    process.exit(1);
  }

  console.log("Server ready! Launching Chrome with video recorder...");
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu", "--window-size=1280,720"],
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: VIDEO_DIR,
      size: { width: 1280, height: 720 },
    },
  });

  const page = await context.newPage();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // Initialize candidate profile in localStorage so dashboard is ready to scan
  await page.goto(`http://localhost:${PORT}`);
  await page.evaluate(() => {
    localStorage.setItem(
      "gojobwise_agent_profile",
      JSON.stringify({
        headline: "Senior Full Stack Engineer",
        experienceYears: 4,
        skills: ["React", "TypeScript", "Node.js", "Python", "PostgreSQL", "Docker", "REST APIs", "Tailwind CSS"],
        resumeText: "Experienced Full Stack Software Engineer with 4 years building scalable web applications.",
        education: "B.Tech in Computer Science",
        currentCompany: "Tech Corp",
        noticePeriodDays: 30,
      })
    );
    localStorage.setItem(
      "gojobwise_agent_prefs",
      JSON.stringify({
        desiredTitles: ["Full Stack Engineer", "Senior Frontend Engineer", "Software Engineer"],
        preferredLocations: ["Remote", "Bengaluru", "San Francisco"],
        workModes: ["Remote", "Hybrid"],
        minSalary: 0,
        minExperience: 2,
        maxExperience: 7,
        industries: ["Technology", "SaaS", "FinTech"],
        isActive: true,
      })
    );
  });

  // Step 1: Land on Homepage (3s)
  console.log("1. Visiting Homepage...");
  await page.goto(`http://localhost:${PORT}`, { waitUntil: "networkidle" });
  await sleep(1500);

  // Smooth scroll down to highlight the hero callout
  await page.evaluate(() => window.scrollBy({ top: 140, behavior: "smooth" }));
  await sleep(1200);

  // Step 2: Click AI Agent Hero Callout Pill (2s)
  console.log("2. Clicking AI Job Agent callout pill...");
  const agentPill = await page.$("a[href='/agent']");
  if (agentPill) {
    await agentPill.click();
  } else {
    await page.goto(`http://localhost:${PORT}/agent`, { waitUntil: "networkidle" });
  }
  await sleep(2000);

  // Step 3: On Dashboard, trigger discovery (5s)
  console.log("3. Triggering 'Find Jobs for Me'...");
  const findBtn = await page.$("button:has-text('Find Jobs for Me')");
  if (findBtn) {
    await findBtn.click();
    console.log("Waiting for matching engine discovery...");
    await sleep(4000); // Watch status animation & scoring
  }

  // Step 4: Smooth scroll down to show matching opportunities (3s)
  console.log("4. Scrolling matching opportunities...");
  await page.evaluate(() => window.scrollBy({ top: 380, behavior: "smooth" }));
  await sleep(2500);

  // Step 5: Open Match Details Modal (5s)
  console.log("5. Opening Match Details modal...");
  const detailButtons = await page.$$("button:has-text('Match Details')");
  if (detailButtons.length > 0) {
    await detailButtons[0].click();
    await sleep(2200);

    // Switch to Match Breakdown tab
    console.log("Inspecting Match Breakdown tab...");
    const breakdownTab = await page.$("button:has-text('Match Breakdown')");
    if (breakdownTab) {
      await breakdownTab.click();
      await sleep(1800);
    }

    // Switch to Interview Prep tab
    console.log("Inspecting Interview Prep Tips tab...");
    const prepTab = await page.$("button:has-text('Interview Prep Tips')");
    if (prepTab) {
      await prepTab.click();
      await sleep(1800);
    }

    // Click Save Job
    console.log("Clicking Save Job...");
    const saveBtn = await page.$("button:has-text('Save Job')");
    if (saveBtn) {
      await saveBtn.click();
      await sleep(1500);
    }
  }

  console.log("6. Finalizing recording...");
  await sleep(1500);

  const video = page.video();
  await context.close();
  await browser.close();

  const videoPath = await video.path();
  console.log("Raw video file:", videoPath);

  const finalVideoPath = path.join(VIDEO_DIR, "gojobwise-ai-job-agent-demo.webm");
  if (fs.existsSync(finalVideoPath)) fs.unlinkSync(finalVideoPath);
  fs.renameSync(videoPath, finalVideoPath);

  console.log("==========================================");
  console.log("DEMO VIDEO RECORDED SUCCESSFULLY!");
  console.log("Saved at:", finalVideoPath);
  console.log("==========================================");

  server.kill();
  process.exit(0);
}

run().catch((err) => {
  console.error("Recording error:", err);
  process.exit(1);
});
